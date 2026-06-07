<template>
  <section class="chat-container">
    <div class="chat-header">
      <el-button class="clear-chat-btn hover-translate" @click="handleClearChat" :disabled="chatStore.chatTalkStatus !== chatTalkStatusEnums.noAsk">{{ $t('Clear Conversation') }}</el-button>
    </div>
    <div class="chat-wrapper" v-loading="chatViewLoading">
      <ChatViewer ref="refChatViewer" :key="chatStore.chatViewerKey" :file-analyzed="fileAnalyzed" :vector-deleted="fileVectorDeleted" @on-analysis="handleFileAnalysis" @on-re-analysis="handleReFileAnalysis" @on-loaded="handleChatViewerMessageListLoaded"></ChatViewer>
    </div>
    <div class="chat-footer">
      <ChatInput ref="refChatInput" :key="chatStore.chatViewerKey" :file-analyzed="fileAnalyzed" :vector-deleted="fileVectorDeleted" @on-re-analysis="handleReFileAnalysis"></ChatInput>
    </div>
  </section>
</template>

<script setup>
import ChatViewer from '@/components/chat/chat-viewer.vue'
import ChatInput from '@/components/chat/chat-input.vue'
import { onMounted, ref, watch } from 'vue';
import { chatStore, userStore } from '@/stores';
import { chatTalkStatusEnums, chatTypeEnums, fileAnalysisStatusEnums } from '@/enums/chat';
import { fileAnalysis, getAnalysisStatus, getFileAnalyzed } from '@/api/chat';
import { ElMessage, ElMessageBox } from 'element-plus';
import { sendMessage, stopReadingTalk, clearChatMessageHistory, getDefaultTargetLang, pushChatMessage } from '@/services/chat-service';
import { errorCodeEnums, planExceedTypeEnums } from '@/enums/base';
import { getCurrentInstance } from 'vue';
import { showPlanExceedDialog } from '@/services/app-service';
import { findLast } from 'lodash';
import { nextTick } from 'vue';
import { addMessageToDB } from '@/db/modles/messages';
import { toRaw } from 'vue';

const { $t } = getCurrentInstance().proxy

const chatViewLoading = ref(false)
const fileAnalyzed = ref(false) // 文件是否已被解析过
const fileVectorDeleted = ref(false) // 文件解析状态是否已过期，需要重新解析
const fileAnalyzeId = ref('') // 文件解析ID

const refChatInput = ref(null)
const refChatViewer = ref(null)

/**
 * 历史记录加载完成时
 */
const handleChatViewerMessageListLoaded = () => {
  setTimeout(() => chatViewLoading.value = false, 300)
}

/**
 * 弹出额度不足弹窗
 * @param {*} exceedType 
 */
const handleShowPlanExceedDialog = exceedType => {
  showPlanExceedDialog(exceedType)
  refChatViewer.startBtnLoading = false
}

/**
 * 开始解析文件
 */
const handleFileAnalysis = async fileId => {
  try {
    // 如果已经解析过并且未过期，则直接自动总结
    if (fileAnalyzed.value && !fileVectorDeleted.value) {
      handleAutoSummarize(fileAnalyzeId.value, fileId)
    } else {
      const res = await fileAnalysis(fileId)
      const beginAnalyzeRes = res.data
      handleCheckFileAnalyze(beginAnalyzeRes.id, fileId, true)
    }
  } catch (res) {
    refChatViewer.value.startBtnLoading = false
    console.log(res)
    // 超出会话限制
    if (res.code === errorCodeEnums.file_num_exceed) {
      handleShowPlanExceedDialog(planExceedTypeEnums.file_num)
      return false
    }
    ElMessage.error(res.msg)
  }
}

/**
 * 重新开始解析文件
 * @param {*} fileId 
 * @param {*} messageBody 
 */
let lastMessageBody = null
const handleReFileAnalysis = async (fileId, messageBody = null) => {
  lastMessageBody = messageBody
  // 设置最后一条重新解析消息loading状态
  const lastMessage = findLast(chatStore.chatMessageList)
  lastMessage.loading = true
  lastMessage.content = ''
  handleFileAnalysis(fileId)
}

/**
 * 修改文件时
 */
const handleFileChanged = async (fileId) => {
  // 获取文件是否已解析过
  const { data: analyzedRes } = await getFileAnalyzed(fileId)
  fileVectorDeleted.value = false
  fileAnalyzeId.value = analyzedRes?.id
  if (analyzedRes.file_status === fileAnalysisStatusEnums.down && !analyzedRes.code) { // 解析完成
    if (analyzedRes.vector_deleted) { // 文件向量已经删除，需要重新解析
      fileVectorDeleted.value = true
    } else {
      handleFileAnalyzeDown(fileAnalyzeId.value, fileId, false)
    }
  } else if (analyzedRes.file_status === fileAnalysisStatusEnums.doing) { // 解析中，轮询解析状态
    handleCheckFileAnalyze(fileAnalyzeId.value, fileId)
  } else if (analyzedRes.file_status === fileAnalysisStatusEnums.no) { // 未解析
    fileAnalyzed.value = false
  } else if (analyzedRes.code === errorCodeEnums.file_page_exceed && !analyzedRes?.vector_deleted) { // 解析失败（页数超额）
    handleShowPlanExceedDialog(planExceedTypeEnums.file_page)
  } else {
    handleFileAnalyzeError(analyzedRes.msg)
  }
}

// 轮询检查解析状态
let checkFileAnalyzeTimer = null
const handleCheckFileAnalyze = async (fileAnalyzeId, fileId, isFirstAnalyzed = false) => {
  if (checkFileAnalyzeTimer) {
    clearTimeout(checkFileAnalyzeTimer)
    checkFileAnalyzeTimer = null
  }
  checkFileAnalyzeTimer = setTimeout(async () => {
    try {
      const { data: checkFileAnalyzeRes } = await getAnalysisStatus(fileAnalyzeId)
      if (checkFileAnalyzeRes.code === errorCodeEnums.file_page_exceed) { // 解析失败（页数超额）
        handleShowPlanExceedDialog(planExceedTypeEnums.file_page)
      } else if (checkFileAnalyzeRes.file_status === fileAnalysisStatusEnums.down && !checkFileAnalyzeRes.code) { // 解析完成
        handleFileAnalyzeDown(checkFileAnalyzeRes.id, fileId, isFirstAnalyzed)
      } else if (checkFileAnalyzeRes.file_status === fileAnalysisStatusEnums.doing) { // 解析中，继续轮询
        checkFileAnalyzeTimer = null
        handleCheckFileAnalyze(fileAnalyzeId, fileId, isFirstAnalyzed)
      } else { // 解析失败
        handleFileAnalyzeError(checkFileAnalyzeRes.msg)
      }
    } catch (res) {
      refChatViewer.value.startBtnLoading = false
      console.log(res)
      // 超出限制
      if (res.code === errorCodeEnums.file_page_exceed) {
        handleShowPlanExceedDialog(planExceedTypeEnums.file_page)
        return false
      }
      ElMessage.error(res.msg)
    }
  }, 1000)
}

/**
 * 解析完成时
 * @param fileAnalyzeId 解析ID
 * @param isFirstAnalyzed 是否是第一次解析，第一次解析完需要自动总结
 */
const handleFileAnalyzeDown = (fileAnalyzeId, fileId, isFirstAnalyzed) => {
  // 重新解析完成时
  if (fileVectorDeleted.value) {
    // 如果是发送消息触发的重新解析，则重新发送用户的消息
    if (lastMessageBody) {
      // 删除最后一条loading消息
      chatStore.chatMessageList.pop()
      nextTick(() => {
        refChatInput.value.handleSendMessage(lastMessageBody)
        lastMessageBody = null
      })
    } else {
      // 修改最后一条消息文案为：加载成功，可以继续提问了
      const lastMessage = findLast(chatStore.chatMessageList)
      lastMessage.loading = false
      lastMessage.content = $t('Loading successfully, you can continue with Ask PDF.')
      lastMessage.true_chat_type = chatTypeEnums.fileTalk
      addMessageToDB(toRaw(lastMessage))
    }
  } else if (isFirstAnalyzed) {
    handleAutoSummarize(fileAnalyzeId, fileId)
    // 消耗权益
    if (userStore.planUsage?.usage?.file_nums >= 0) {
      userStore.planUsage.usage.file_nums++
    }
  }
  chatStore.chatFileAnalyzeId = fileAnalyzeId
  fileAnalyzed.value = true
  fileVectorDeleted.value = false
}

/**
 * 自动总结
 * @param fileAnalyzeId 解析ID
 * @param fileId 文件ID
 */
const handleAutoSummarize = (fileAnalyzeId, fileId) => {
  const data = {
    content: "summarize",
    id: fileAnalyzeId,
    file_id: fileId,
    retry: 0,
    auto_summary: 1,
    chat_type: chatTypeEnums.fileTalk,
    auto_send: 1,
    target_lang: getDefaultTargetLang()
  }
  refChatViewer.value.showStartBtn = false
  sendMessage(data).then(res => {
    if (res?.code) {
      refChatViewer.value.startBtnLoading = false
      refChatViewer.value.showStartBtn = true
    }
    // 超出会话限制
    if (res?.code === errorCodeEnums.chat_num_exceed) {
      refChatInput.value.planIsExceed.value = true
      refChatInput.value.planIsExceedVisibility.value = true
    }
    chatStore.chatTalkStatus = chatTalkStatusEnums.noAsk
    // 如果内容为空或者ai解析失败，则把pdf剩余解析数量加回去
    if ([errorCodeEnums.file_is_empty, errorCodeEnums.ai_error].includes(res?.code)) {
      userStore.planUsage.usage.file_nums--
    }
  }).catch(res => {
    console.log(res)
  })
}

// 解析失败时
const handleFileAnalyzeError = (msg) => {
  ElMessage.error(msg)
  fileAnalyzed.value = true
}

const handleClearChat = () => {
  ElMessageBox.confirm(
    $t('Would you like to delete this conversation?'),
    {
      type: 'info',
      confirmButtonText: $t('Confirm Delete'),
      cancelButtonText: $t('Cancel')
    }
  ).then(() => {
    const chatId = chatStore.chatId
    if (chatId) {
      clearChatMessageHistory(chatStore.chatId).then(res => {
        console.log('clear success')
      })
    }
  })
}

/**
 * 如果有切换文件或者从文件切换到首页，则停止返回数据
 */
 watch(() => chatStore.chatViewerKey, () => {
  if (chatStore.chatTalkStatus !== chatTalkStatusEnums.noAsk) {
    stopReadingTalk()
  }
})

watch(() => chatStore.chatFileId, fileId => {
  fileAnalyzed.value = true
  fileVectorDeleted.value = false
  if (fileId) {
    handleFileChanged(fileId)
  }
  chatViewLoading.value = true
  // 重新渲染视图
  chatStore.chatViewerKey++
}, { immediate: true })

onMounted(() => {
})
</script>

<style scoped lang="scss">
.chat-container {
  display: flex;
  flex-direction: column;
  margin-left: 24px;
  flex: 1;
  background: none;
  box-shadow: none;
  overflow: hidden;
  position: relative;
  background-color: var(--color-prompt-bg);
  border-radius: .16rem;
  .chat-wrapper {
    display: flex;
    flex-direction: column;
    justify-content: space-around;
    flex: 1;
    overflow: hidden;
    // height: calc(100% - 0.4rem - 0.8rem);
    width: 100%;
    margin: 0 auto;
    box-sizing: border-box;
    .chat-tip {
      text-align: center;
      font-size: .14rem;
      color: var(--color-grey);
      margin: 16px auto 32px;
    }
  }
  .chat-header {
    padding: .2rem;
    display: flex;
    justify-content: end;
    .clear-chat-btn {
      padding: .075rem .23rem;
      font-size: .14rem;
      color: #5a5a5a;
      border-radius: 999px;
      background-color: #efefef;
      border: 1px solid rgba($color: #000000, $alpha: 0.06);
      z-index: 2;
    }
  }
  .chat-footer {
    padding: .16rem;
  }
}
</style>
