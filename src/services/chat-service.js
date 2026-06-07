import { getChatHistory, getChatInstruction, getChatTalkStream, getSingleChatId, messageLike, clearChatHistory } from '@/api/chat'
import { addFileToDB, delFileToDB } from '@/db/modles/files'
import { addManyMessageToDB, addMessageToDB, getMessageModleData, getMessagesFromDB, updateMessageToDB, clearMessageToDB } from '@/db/modles/messages'
import { errorCodeEnums, languageCnOptionsEnums, languageComOptionsEnums } from '@/enums/base'
import { chatTalkStatusEnums, chatTypeEnums, messageTypeEnums } from '@/enums/chat'
import { isArray } from '@/libs/tools'
import { appStore, chatStore, userStore } from '@/stores'
import { ElMessage } from 'element-plus'
import { isString, findLast, map, sortedUniq, filter, uniq, sortBy, last } from 'lodash'
import { nextTick, toRaw } from 'vue'

// 用于停止请求
let xhrRequest = null
// 用于逐字输出
let talkingContent = ''
let talkingContentPushTimer = null
let talkingContentEnd = false // 接口是否已经返回结束
let lastTalkingData = null // 最后一次返回的结果数据，需要存起来

/**
 * 根据区域获取支持的翻译的语种列表
 * @returns 
 */
export const getTragetLangOptions = () => {
  const langOptions = appStore.isCN ? languageCnOptionsEnums : languageComOptionsEnums
  const list = []
  for (let key in langOptions) {
    list.push({ value: key, label: langOptions[key] })
  }
  return list
}

/**
 * 根据当前界面语言获取默认目标语种
 * @param {*} defaultLang 
 * @returns 
 */
export const getDefaultTargetLang = () => {
  let localLanguage = appStore.language.toLocaleLowerCase()
  // 国内版只有中英文
  if (appStore.isCN) {
    if (localLanguage.indexOf('zh') >= 0) {
      return 'zh-cn'
    }
    return 'en'
  }
  // 海外版根据当前界面语言来获取接口支持的语言标识
  if (languageComOptionsEnums[localLanguage]) {
    return localLanguage
  }
  localLanguage = localLanguage.split('-')[0]
  if (languageComOptionsEnums[localLanguage]) {
    return localLanguage
  }
  return 'en'
}

/**
 * 发送消息
 * @typeof {Object} data 发送的消息体
 * @property {String} content 消息内容
 * @property {Number} id 每次解析一个文件后生成的解析ID（默认使用chatStore中的chatFileAnalyzeId）
 * @property {Number} chat_id 对话ID（默认使用chatStore中的chatId）
 * @property {Number} file_id 文件ID（默认使用chatStore中的chatFileId）
 * @property {Number} retry 是否是重发
 * @property {Number} auto_summary 是否自动总结
 * @property {Number} chat_type 对话类型（默认使用chatStore中的chatType）
 * @property {Number} page 按页翻译和按页总结的页数
 * @property {String} target_lang 翻译的目标语言
 * @property {Number} auto_send 为1的话不会显示右边的消息
 * @returns {Promise} 对话结束时会回调.then方法
 */
export const sendMessage = data=> {
  return new Promise(async (resolve, reject) => {
    try {
      chatStore.chatTalkStatus = chatTalkStatusEnums.waiting
      let talkingDelay = 0
      // 自动总结和重发不需要缓存用户发的消息
      if (!data?.auto_send) {
        const messageData = getMessageModleData({
          message_type: messageTypeEnums.user,
          content: data.content,
          single_chat_id: 0,
          chat_id: data.chat_id || chatStore.chatId,
          chat_type: data.chat_type
        })
        // 发送的消息插入界面中并存到本地缓存
        chatStore.chatMessageList.push(messageData)
        addMessageToDB(messageData)
        talkingDelay = 100
      } else {
        delete data.auto_send
      }
      // 生成ai回答的数据结构
      const talkMessageData = getMessageModleData({
        message_type: messageTypeEnums.assistant,
        content: '',
        single_chat_id: 0,
        is_ai_talk: true,
        chat_type: data.chat_type,
        page: data.page,
        end_page: data.end_page
      })
      // 插入store中，显示在界面上
      talkMessageData.loading = true
      setTimeout(() => {
        chatStore.chatMessageList.push(talkMessageData)
      }, 300 + talkingDelay)
      // 获取单次会话ID
      const { data: singleChatData } = await getSingleChatId()
      const singleChatId = singleChatData.single_chat_id
      // 设置默认请求参数
      const askBody = {
        id: chatStore.chatFileId ? chatStore.chatFileAnalyzeId : 0,
        single_chat_id: singleChatId,
        content: data.content,
        target_lang: data.target_lang || chatStore.chatTargetLang,
        chat_type: chatStore.chatType,
        chat_id: chatStore.chatId,
        file_id: chatStore.chatFileId,
        retry: 0
      }
      // 自定义请求参数覆盖默认请求参数
      Object.assign(askBody, data)
      // 请求接口获取流式数据
      const resp = await getChatTalkStream(askBody, (xhr) => {
        xhrRequest = xhr
      }, (response, xhr) => {
        // 错误处理
        if (response?.code) {
          chatStore.chatTalkStatus = chatTalkStatusEnums.noAsk
          // 需要插入到消息列表里的错误信息状态码
          const needAppendMessageListCodes = [
            errorCodeEnums.ai_error,
            errorCodeEnums.file_is_empty,
            errorCodeEnums.ai_no_like_content,
            errorCodeEnums.ai_page_no_content,
            errorCodeEnums.long_time_no_ask
          ]
          if (needAppendMessageListCodes.includes(response.code)) {
            const talkMessageData = chatStore.chatMessageList[chatStore.chatMessageList.length - 1]
            talkMessageData.content = response.msg
            talkMessageData.chat_id = chatStore.chatId
            chatStore.streamIndex++
            addMessageToDB(toRaw(talkMessageData))
          } else {
            chatStore.chatMessageList.pop()
          }
          // 不需要提示错误信息的状态码
          const notShowErrorMessageCodes = [
            errorCodeEnums.chat_num_exceed,
            ...needAppendMessageListCodes
          ]
          if (!notShowErrorMessageCodes.includes(response.code)) {
            ElMessage.error(response.msg)
          }
          resolve(response)
        } else {
          chatStore.chatTalkStatus = chatTalkStatusEnums.talking
          readTalkStreamChunkCallback(response)
        }
      })
      // 定时监测内容完全输出后在返回then
      const checkIsPushEndTimer = setInterval(() => {
        if (!talkingContentPushTimer) {
          clearInterval(checkIsPushEndTimer)
          resolve(resp)
        }
      }, 300)
    } catch (err) {
      reject(err)
    }
  })
}

/**
 * 停止回答
 */
export const stopReadingTalk = () => {
  if (xhrRequest) {
    xhrRequest.abort()
    xhrRequest = null
  }
  // 重置最后一条消息
  const talkMessageData = chatStore.chatMessageList[chatStore.chatMessageList.length - 1]
  if (!talkMessageData) return false
  talkMessageData.chat_id = chatStore.chatId
  talkMessageData.id = talkMessageData.id.toString()
  if (!talkMessageData?.content) {
    chatStore.chatMessageList.pop()
  } else if (talkMessageData) {
    talkMessageData.loading = false
    talkMessageData.is_stoped = true
    addMessageToDB(toRaw(talkMessageData))
  }
  chatStore.streamIndex++
  clearTalkMessagePushTimer()
  chatStore.chatTalkStatus = chatTalkStatusEnums.noAsk
}

/**
 * 读取并处理每次返回的结果回调
 */
const readTalkStreamChunkCallback = streamChunk => {
  const now = new Date().getTime()
  const talkMessageData = chatStore.chatMessageList[chatStore.chatMessageList.length - 1]
  talkMessageData.id = now
  // 有 single_chat_id 说明已经到了最后结果
  if (streamChunk?.single_chat_id) {
    talkingContentEnd = true
    lastTalkingData = streamChunk
    // 消耗权益数量
    if (streamChunk.usage_num > 0) {
      userStore.planUsage.usage.chat_nums = userStore.planUsage.usage.chat_nums + streamChunk.usage_num
    }
  } else {
    if (isArray(streamChunk.choices)) {
      streamChunk.choices.forEach(chunk => {
        if (chunk.delta) {
          const delta = chunk.delta
          talkingContent += delta.content || ''
          pushMessageContentToChatViewer()
        }
      })
    }
  }
}

/**
 * 将内容逐字输出到网页中
 */
const pushMessageContentToChatViewer = () => {
  if (!talkingContentPushTimer) {
    talkingContentEnd = false
    const talkMessageData = findLast(chatStore.chatMessageList)
    talkingContentPushTimer = setInterval(() => {
      const lastWord = talkingContent[talkMessageData.content.length]
      if (lastWord) {
        talkMessageData.content += lastWord
        talkMessageData.id++
      } else if (talkingContentEnd) {
        clearTalkMessagePushTimer()
      }
      // 每次输入都+1，用来触发更新滚动条位置到最底部
      chatStore.streamIndex++
    }, 16)
  }
}

/**
 * 清除逐字输出定时器
 */
const clearTalkMessagePushTimer = () => {
  if (talkingContentPushTimer) {
    clearInterval(talkingContentPushTimer)
    talkingContentPushTimer = null
  }
  if (talkingContent.length) talkingContent = ''
  if (lastTalkingData) {
    const talkMessageData = findLast(chatStore.chatMessageList)
    Object.assign(talkMessageData, lastTalkingData)
    talkMessageData.loading = false
    talkMessageData.pages = getMessageItemPageList(talkMessageData.org_file_content)
    // 储存当前对话的chatId
    chatStore.chatId = lastTalkingData.chat_id
    lastTalkingData = null
    addMessageToDB(toRaw(talkMessageData))
  }
}

/**
 * 插入消息到聊天中
 * @param {*} data 
 * @param {*} loading 
 * @param {boolean} toDB 是否插入消息到本地缓存中
 */
export const pushChatMessage = (data, loading = false, toDB = false) => {
  const messageData = getMessageModleData({
    ...data,
    loading,
  })
  chatStore.chatMessageList.push(messageData)
  setTimeout(() => chatStore.streamIndex++, 200)
  if (toDB) addMessageToDB(messageData)
}

/**
 * 获取引导词加入到对话中
 * @param {*} chatType 
 * @param {*} langType 
 */
export const sendChatInstructionMessage = async (chatType, langType) => {
  const { data: chatInstructionData } = await getChatInstruction({ chat_type: chatType, lang_type: langType })
  if (chatInstructionData?.change_chat_type_web) {
    const data = { content: chatInstructionData.change_chat_type_web, target_lang: chatInstructionData.change_lang_type, message_type: messageTypeEnums.assistant }
    pushChatMessage(data)
  }
}

/**
 * 消息点赞或点踩
 * @param {*} messageId 
 * @param {*} liked 
 * @returns 
 */
export const likeMessage = async (messageId, liked) => {
  // 更新本地缓存
  await updateMessageToDB(messageId, { liked })
  // 更新Store数据
  const message = findLast(chatStore.chatMessageList, (item) => item.id === messageId)
  message.liked = liked
  const res = await messageLike(messageId.length > 13 ? messageId : parseInt(messageId), liked)
  return res
}

/**
 * 从缓存数据库或接口中获取对话历史列表
 * @param {*} chatType 
 * @param {*} fileId 
 * @returns 
 */
export const getMessageList = (chatType, fileId, page = 1, pageSize = 20) => {
  function setMessageList (list) {
    if (isArray(list) && list.length) {
      list.forEach(message => {
        // ai返回的ID是大数字，是转换成string后的
        // 是否是ai回答的（不好含引导词等）
        message.is_ai_talk = isString(message.id) && message?.message_type === messageTypeEnums.assistant
        message.pages = getMessageItemPageList(message.org_file_content)
        // 是否在界面上显示（主要用于新消息出场动画）
        message.is_show = true
        // 是否是中途暂停
        message.is_stoped = false
      })
    }
    return list
  }
  return new Promise(async (resolve, reject) => {
    try {
      // 优先从缓存中获取，没有的话再从接口中获取并储存到本地数据库中
      const cacheMessageList = await getMessagesFromDB(fileId, page, pageSize)
      if (cacheMessageList && cacheMessageList.length) {
        resolve(setMessageList(cacheMessageList))
      } else {
        let nextToken = chatStore.historyNextTokens[chatStore.chatFileId]
        // 如果为0说明拉取完成
        if (nextToken === 0) {
          resolve([])
          return false
        } else {
          nextToken = nextToken || ''
        }
        getChatHistory(chatType, fileId, nextToken).then(({ data }) => {
          data.list.reverse()
          chatStore.historyNextTokens[chatStore.chatFileId] = data.token
          addManyMessageToDB(data.list)
          resolve(setMessageList(data.list))
        }).catch((error) => {
          reject(error)
        })
      }
    } catch (e) {
      reject(e)
    }
  })
}

/**
 * 清空当前对话记录
 * @param {*} chatId 
 * @returns 
 */
export const clearChatMessageHistory = async chatId => {
  try {
    // 自动总结等消息不删除
    const excludeChatTypes = [chatTypeEnums.autoSummary]
    await clearChatHistory(chatId)
    await clearMessageToDB(chatId, excludeChatTypes)
    // 倒序删除防止index错乱导致删除错误
    const len = chatStore.chatMessageList.length
    for (let i = len - 1; i >= 0; i--) {
      const message = chatStore.chatMessageList[i]
      if (message.chat_id === chatId && !excludeChatTypes.includes(message.true_chat_type)) {
        chatStore.chatMessageList.splice(i, 1)
      }
    }
    // 当前会话中的最后一条消息chatId 赋值给当前会话ID
    const lastMessage = findLast(chatStore.chatMessageList)
    if (lastMessage) chatStore.chatId = lastMessage.chat_id
    return true
  } catch (e) {
    console.log(e)
    return false
  }
}

/**
 * 选择文件后从db中删除旧的文件，并插入新的文件到最后
 * @param {*} chatFile 
 */
export const addChatFile = async chatFile => {
  try {
    await delFileToDB(chatFile.id)
    await addFileToDB(chatFile)
    // 把当前文件插入最开始
    const index = chatStore.chatFiles.findIndex(file => file.id === chatFile.id)
    if (index < 0) {
      chatStore.chatFiles.unshift(chatFile)
    } 
  } catch (e) {
    console.log(e)
  }
}

/**
 * 获取消息中的分析出来的文档页数数组
 * @param {*} orgFileContent 
 * @returns 
 */
export const getMessageItemPageList = orgFileContent => {
  if (!orgFileContent || !orgFileContent.length) return []
  const pages = filter(sortBy(uniq(map(orgFileContent, item => item.metadata.page))), item => item > 0)
  return pages
}
