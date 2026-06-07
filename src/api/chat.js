import Http from '@/libs/http/request'
import HttpXhr from '@/libs/http/request-xhr'

/**
 * 获取用户ai使用量和vip信息
 * @returns 
 */
export const getChatUsage = () => {
  return Http.request({
    url: '/v1/ai/chat/usage',
    method: 'get'
  })
}

/**
 * 获取对话历史记录
 * @param {*} chatType 
 * @param {*} fileId 
 * @param {String} nextToken
 * @returns 
 */
export const getChatHistory = (chatType, fileId, nextToken) => {
  return Http.request({
    url: '/v1/ai/chat/history',
    params: {
      chat_type: chatType,
      file_id: fileId,
      token: nextToken
    },
    method: 'get'
  })
}

/**
 * 清空历史记录
 * @param {*} chatId 
 * @returns 
 */
export const clearChatHistory = chatId => {
  return Http.request({
    url: '/v1/ai/chat/clear',
    data: {
      chat_id: chatId
    },
    method: 'post'
  })
}

/**
 * 获取对话引导词
 * @typedef {Object} params
 * @property {String} chat_type 对话类型：@/enums/chat.js/chatType
 * @property {String} lang_type 翻译对应的语言
 * @returns 
 */
export const getChatInstruction = params => {
  return Http.request({
    url: '/v1/ai/chat/instruction',
    params,
    method: 'get'
  })
}

/**
 * 获取单次对话ID(每次发消息的时候需要调用)
 * @returns 
 */
export const getSingleChatId = () => {
  return Http.request({
    url: '/v1/ai/chat/single-chat-id',
    method: 'get'
  })
}

/**
 * 调用talk-stream接口后，再轮询(2-3s一次)调用此接口查询ai的回答。(防止服务输出到客户端超时，导致客户端获取不到ai的回答)
 * @param {String} singleChatId 单次对话ID
 * @returns 
 */
export const getChatTalkStreamResult = singleChatId => {
  return Http.request({
    url: '/v1/ai/chat/single-chat',
    params: { single_chat_id: singleChatId },
    method: 'get'
  })
}

/**
 * 获取单次对话结果(ai返回的流式结果数据)
 * @typedef {Object} data
 * @property {Number} single_chat_id 单次对话的id
 * @property {Number} chat_id 如果为空就表示开启新的对话
 * @property {Number} file_id 文件id
 * @property {Number} chat_type 对话类型
 * @property {Number} target_lang 当chat_type=translate 时，需要传此字段。表示翻译的目标语言
 * @property {Number} content 用户输入的代总结的文本
 * @property {Number} last_single_chat_id 上次对话时的对话id，重试时要传此字段
 * @property {Number} page 文件页数
 * @property {Number} retry 是否是重试，1是，0否(默认否)
 * @property {Number} auto_summary 是否触发自动总结，1是，0否
 * @param {Function} oninit(xhr) 初始化完成回调
 * @param {Function} onprogress 返回过程中的回调函数
 * @returns 
 */
export const getChatTalkStream = async (data, oninit, onprogress) => {
  return await HttpXhr.request({
    url: '/v1/ai/chat/talk-stream',
    method: 'post',
    data,
    oninit,
    onprogress
  })
}

/**
 * 查询文件历史解析状态
 */
export const getFileAnalyzed = fileId => {
  return Http.request({
    url: '/v1/ai/file/analyzed',
    params: { file_id: fileId },
    showError: false,
    method: 'get'
  })
}

/**
 * 开始解析文件
 * @param {*} fileId 
 * @param {*} password 文件有密码的话需要传文件密码
 * @returns 
 */
export const fileAnalysis = (fileId, password = '') => {
  return Http.request({
    url: '/v1/ai/file/analysis-file',
    data: { file_id: fileId, password },
    showError: false,
    method: 'post'
  })
}

/**
 * 查询文件解析状态
 * @param {*} id 解析文件返回的解析id
 */
export const getAnalysisStatus = id => {
  return Http.request({
    url: '/v1/ai/file/check-status',
    params: { id },
    showError: false,
    method: 'get'
  })
}

/**
 * 消息点赞或点踩
 * @param {String} id 消息ID
 * @param {Number} like 点赞状态
 * @returns 
 */
export const messageLike = (id, like) => {
  return Http.request({
    url: '/v1/ai/chat/like',
    data: { id, like },
    method: 'post'
  })
}
