import { defineStore } from 'pinia'
import { ref, reactive, computed, shallowReactive, shallowRef } from 'vue'
import { chatTalkStatusEnums } from '@/enums/chat'

export const useChatStore = defineStore('chat', () => {
  // 回答状态
  const chatTalkStatus = ref(chatTalkStatusEnums.noAsk)
  const chatType = ref('')
  const chatFileId = ref(0)
  // 当前文件解析状态是否已过期被删除
  const chatFileVectorDeleted = ref(false)
  const chatId = ref(0)
  const chatTargetLang = ref('') // 目标语言
  // 当前对话的对话列表
  const chatMessageList = reactive([])
  // 用于监听内容输出，并更新滚动条位置等
  const streamIndex = ref(0)
  // 用于监听文件ID变化重新加载对话框
  const chatViewerKey = ref(0)
  // 已打开的文件列表(点过就算，用于显示在pdf对话顶部的文件列表)
  const chatFiles = reactive([])
  // 已打开并下载过的文件列表(会包含临时文件地址等，用于循环已打开过的pdf文件预览)
  const openedChatFiles = reactive([])
  // 当前对话的文件信息
  const chatFile = ref(null)
  // 当前对话文件解析ID
  const chatFileAnalyzeId = ref(0)
  // pdf 左侧预览区域宽度
  const chatViewerWidth = ref('')
  // 历史记录分页token
  const historyNextTokens = shallowReactive({})
  return {
    chatTalkStatus,
    chatType,
    chatFileId,
    chatFileVectorDeleted,
    chatId,
    chatTargetLang,
    chatMessageList,
    streamIndex,
    chatFiles,
    openedChatFiles,
    chatFile,
    chatFileAnalyzeId,
    chatViewerKey,
    chatViewerWidth,
    historyNextTokens
  }
})