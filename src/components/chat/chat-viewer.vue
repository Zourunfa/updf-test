<template>
  <Scroll ref="refScroll" :y="true" class="chat-list" @on-scroll-top="handleScrolledTop">
    <div class="chat-message-wrapper show" v-if="chatStore.chatFileId">
      <div class="chat-message chat-file-message">
        <FileItem class="chat-file" :show-index="false" :show-logo="true" :size="chatStore.chatFile?.size" :show-name="chatStore.chatFile?.show_name" :total-page="chatStore.chatFile?.total_page"></FileItem>
        <div class="chat-message-content" v-if="!props.fileAnalyzed" v-html="$t('Hello, I am <span>UPDF AI</span><br>Please start conversations with AI assistant.')"></div>
        <div class="chat-message-content" v-else v-html="$t('Hello, I am <span>UPDF AI</span>')"></div>
        <el-button v-if="showStartBtn" class="start-btn hover-translate" @click="handleStartAnalysis" :disabled="startBtnLoading">
          <span class="logo-loading" v-if="startBtnLoading"><LogoLoading /></span>
          {{ startBtnLoading ? $t('Reloading...') : $t('Get Started') }}
        </el-button>
      </div>
    </div>
    <div class="load-history-loading" v-loading="loadHistoryLoading"></div>
    <div class="chat-message-wrapper" v-for="(item, index) of chatStore.chatMessageList" :key="index" :class="`from-${item.message_type} ${item.is_show ? 'show' : ''}`">
      <div class="chat-user ai" v-if="item.message_type === messageTypeEnums.assistant">
        <img src="@/assets/images/icon/icon-ai-24.svg" v-svg-inline class="icon-ai" />
        UPDF AI
        <div class="message-controls">
          <button class="hover-show regenerate" v-if="item.is_ai_talk && !item.loading && ![chatTypeEnums.autoSummary, chatTypeEnums.fileAnalyzeExpired].includes(item.true_chat_type)" @click="handleRegenerate(index)"><img src="@/assets/images/icon/icon-regenerate-24.svg" v-svg-inline />{{ $t('Regenerate') }}</button>
          <button class="hover-show like" :class="{ active: item.liked === messageLikedEnums.like }" v-if="item.is_ai_talk && !item.loading && ![chatTypeEnums.fileAnalyzeExpired].includes(item.true_chat_type)" @click="handleMessageLike(item.id, messageLikedEnums.like, item.liked)"><img src="@/assets/images/icon/icon-like-24.svg" v-svg-inline /></button>
          <button class="hover-show unlike has-line" :class="{ active: item.liked === messageLikedEnums.unlike }" v-if="item.is_ai_talk && !item.loading && ![chatTypeEnums.fileAnalyzeExpired].includes(item.true_chat_type)" @click="handleMessageLike(item.id, messageLikedEnums.unlike, item.liked)"><img src="@/assets/images/icon/icon-unlike-24.svg" v-svg-inline /></button>
          <el-tooltip raw-content placement="top" effect="dark" :key="tooltipKey">
            <template #content>{{ copyBtnText }}</template>
            <button v-if="item.is_ai_talk && !item.loading" class="hover-show" @click="handleCopyContent(item.content)" @mouseleave="handleResetCopyBtnText()"><img src="@/assets/images/icon/icon-copy-24.svg" v-svg-inline /></button>
          </el-tooltip>
        </div>
      </div>
      <div class="chat-user user" v-else-if="[chatTypeEnums.filePageSummary, chatTypeEnums.filePageTranslate, chatTypeEnums.fileSummary, chatTypeEnums.fileTranslate, chatTypeEnums.summary, chatTypeEnums.explain, chatTypeEnums.translate].includes(item.true_chat_type)">
        <img src="@/assets/images/icon/icon-user-24.svg" v-svg-inline class="icon-user" />
        {{ $t(item.true_chat_type) }}
      </div>
      <div class="chat-message" :key="item.id">
        <div class="chat-loading" v-if="item.loading && !item.content">
          <LogoLoading class="loading-icon" /> 
          <template v-if="[chatTypeEnums.fileAnalyzeExpired].includes(item.true_chat_type)">
            {{ $t('Reloading...') }}
          </template>
          <template v-else>
            {{ $t('Loading...') }}
          </template>
        </div>
        <div v-else class="chat-message-content" v-key="item.id" v-markdown :data-content="item.content"></div>
        <div class="message-footer-controls" v-if="item.message_type === messageTypeEnums.assistant && !item.loading">
          <!--显示总结和翻译的页数-->
          <template v-if="[chatTypeEnums.fileSummary, chatTypeEnums.fileTranslate, chatTypeEnums.autoSummary].includes(item.true_chat_type)">
            <template v-if="item.true_chat_type === chatTypeEnums.fileSummary">
              <span class="file-page-tip">{{ sprintf($t(formatTextEnums[(item.page === item.actual_end_page || !item.actual_end_page ? chatTypeEnums.filePageSummary : chatTypeEnums.fileSummary)]), item.page, item.actual_end_page) }}</span>
            </template>
            <template v-else-if="item.true_chat_type === chatTypeEnums.fileTranslate">
              <span class="file-page-tip">{{ sprintf($t(formatTextEnums[(item.page === item.actual_end_page || !item.actual_end_page ? chatTypeEnums.filePageTranslate : chatTypeEnums.fileTranslate)]), item.page, item.actual_end_page) }}</span>
            </template>
            <!--自动总结：因页数太多没有总结完毕时，显示已总结的页数和继续总结按钮(当前是最后一条消息时显示)-->
            <template v-else-if="item.true_chat_type === chatTypeEnums.autoSummary && item.actual_end_page < chatStore.chatFile.total_page">
              <span class="file-page-tip">{{ sprintf($t(formatTextEnums[(item.page === item.actual_end_page || !item.actual_end_page ? chatTypeEnums.filePageSummary : chatTypeEnums.fileSummary)]), item.page, item.actual_end_page) }}</span>
              <template v-if="messageListLength === 1 && chatStore.chatTalkStatus === chatTalkStatusEnums.noAsk">
                <button @click="handleContinue(chatTypeEnums.fileSummary, item)" class="right-btn btn-continue hover-translate">{{ $t('Keep Summarize') }}</button>
              </template>
            </template>
            <!--按页总结和按页翻译中途停止时或执行完毕时，显示继续总结和继续翻译按钮(当前是最后一条消息时显示)-->
            <template v-if="index === messageListLength - 1 && !isTalking && item.actual_end_page !== chatStore.chatFile.total_page">
              <template v-if="[chatTypeEnums.fileSummary, chatTypeEnums.fileTranslate].includes(item.true_chat_type)">
                <button v-if="item.true_chat_type === chatTypeEnums.fileSummary" @click="handleContinue(chatTypeEnums.fileSummary, item)" class="right-btn btn-continue hover-translate">{{ $t('Keep Summarize') }}</button>
                <button v-else-if="item.true_chat_type === chatTypeEnums.fileTranslate" @click="handleContinue(chatTypeEnums.fileTranslate, item)" class="right-btn btn-continue hover-translate">{{ $t('Keep Translate') }}</button>
              </template>
            </template>
          </template>
          <!--解析过期需要重新解析-->
          <template v-else-if="[chatTypeEnums.fileAnalyzeExpired].includes(item.true_chat_type)">
            <button @click="handleReFileAnalysis" class="right-btn btn-reload hover-translate">{{ $t('ai_Reload') }}</button>
          </template>
        </div>
        <div class="message-footer-pages" v-if="item?.pages?.length" @click="handleGotoPage">
          <span class="btn-page hover-translate" v-for="page in item.pages" :data-page="page" :key="page">{{ page }}</span>
        </div>
      </div>
    </div>
  </Scroll>
</template>

<script setup>
import Scroll from '@/components/common/scroll.vue'
import LogoLoading from '@/components/common/logo-loading.vue'
import FileItem from '../files/file-item.vue'
import { onMounted, ref } from 'vue'
import { appStore, chatStore } from '@/stores'
import { getDefaultTargetLang, getMessageList, likeMessage, pushChatMessage, sendChatInstructionMessage } from '@/services/chat-service'
import { chatTalkStatusEnums, chatTypeEnums, messageLikedEnums, messageTypeEnums } from '@/enums/chat'
import { nextTick, watch, getCurrentInstance } from 'vue'
import { copyText, sprintf } from '@/libs/tools'
import { findLast } from 'lodash'
import { ElMessage } from 'element-plus'
import { formatTextEnums } from '@/enums/base'
import { computed } from 'vue'
const { $t, $bus } = getCurrentInstance().proxy

const props = defineProps({
  fileAnalyzed: { // 文件是否已解析
    type: Boolean,
    default: false,
  },
  vectorDeleted: { // 文件解析状态是否已超过14天被删除
    type: Boolean,
    default: false,
  }
})

// 是否正在回答或等待中
const isTalking = computed(() => chatStore.chatTalkStatus !== chatTalkStatusEnums.noAsk)

// 开始解析按钮状态
const startBtnLoading = ref(false)
const showStartBtn = ref(false)

const emits = defineEmits(['on-analysis', 'on-re-analysis', 'on-loaded'])

const refScroll = ref(null)

const tooltipKey = ref(0)
const copyBtnText = ref($t('Copy'))
const messageListLength = computed(() => chatStore.chatMessageList.length)

// 滚动到顶部时加载历史记录
const loadHistoryLoading = ref(false)
let historyIsEnd = false, page = 2
const handleScrolledTop = async () => {
  if (loadHistoryLoading.value || historyIsEnd || chatStore.chatMessageList.length < 20) return
  // 记录加载前距离底部的距离，用于加载新的列表后滚动到当前位置
  const scrolledBottomLast = refScroll.value.viewEl.clientHeight
  loadHistoryLoading.value = true
  try {
    const messageList = await getMessageList(chatStore.chatType, chatStore.chatFileId, page)
    chatStore.chatMessageList.unshift(...messageList)
    if (!messageList.length) {
      historyIsEnd = true
    } else {
      page++
    }
    nextTick(() => {
      const scrollToY = refScroll.value.viewEl.clientHeight - scrolledBottomLast
      refScroll.value.scrollTo(0, scrollToY)
      loadHistoryLoading.value = false
    })
  } catch(e) {
    console.log(e)
    loadHistoryLoading.value = false
  }
}

/**
 * 设置滚动条到最底部
 */
const handleScrollToBottom = (duration) => {
  setTimeout(() => refScroll.value?.scrollToBottom(duration), 100)
}

/**
 * 复制内容
 */
const handleCopyContent = content => {
  copyText(content)
  copyBtnText.value = $t('Copied')
  tooltipKey.value++
  if (appStore.isInMobile) {
    ElMessage.success($t('Copied'))
  }
}
/**
 * 复制成功并鼠标离开后重置复制按钮提示文案
 */
const handleResetCopyBtnText = () => {
  setTimeout(() => {
    tooltipKey.value++
    copyBtnText.value = $t('Copy')
  }, 500)
}

/**
 * 点赞或踩或取消点踩
 * @params {String} messageId 每条消息的id
 * @params {Number} liked 1点赞，2踩
 * @params {Number} currentLiked 当前点赞或踩状态
 */
const handleMessageLike = (messageId, liked, currentLiked) => {
  const newLiked = currentLiked === liked ? messageLikedEnums.default : liked
  likeMessage(messageId, newLiked).then(res => {
    console.log(res)
  })
}

/**
 * 开始解析
 */
const handleStartAnalysis = () => {
  // debugger
  startBtnLoading.value = true
  emits('on-analysis', chatStore.chatFileId)
}

/**
 * 重新解析
 */
const handleReFileAnalysis = () => {
  emits('on-re-analysis', chatStore.chatFileId)
}

/**
 * 继续总结/翻译
 */
const handleContinue = (chatType, message) => {
  let page = message.actual_end_page + 1
  $bus.emit('on-continue', { chatType, page })
}

/**
 * 重新生成
 * @param {*} index 
 */
const handleRegenerate = index => {
  // 如果正在回答中，则不允许重新生成
  if (chatStore.chatTalkStatus !== chatTalkStatusEnums.noAsk) return false
  const message = chatStore.chatMessageList[index]
  let content = ''
  let chatType = message.chat_type
  // 按页总结和翻译
  if ([chatTypeEnums.filePageSummary, chatTypeEnums.fileSummary, chatTypeEnums.filePageTranslate, chatTypeEnums.fileTranslate].includes(chatType)) {
    const endPage = message.actual_end_page || message.page
    $bus.emit('on-tools-regenerate', [chatType, message.page, endPage])
    return false
  }
  // 正常对话或自动总结等
  if (index > 0) {
    const prevMessage = chatStore.chatMessageList[index - 1]
    if (prevMessage.message_type === messageTypeEnums.user) {
      content = prevMessage.content
    }
  }
  const messageBody = {
    content,
    retry: message.is_stoped ? 0 : 1,
    chat_type: chatType,
    last_single_chat_id: message.is_stoped ? 0 : message.single_chat_id,
    auto_summary: chatType === chatTypeEnums.autoSummary ? 1 : 0,
    target_lang: message.target_lang || getDefaultTargetLang(),
  }
  $bus.emit('on-regenerate', messageBody)
}

/**
 * 跳转到指定页数
 * @param {*} event 
 */
const handleGotoPage = event => {
  const page = parseInt(event.target.dataset.page)
  $bus.emit('on-goto-page', { fileId: chatStore.chatFileId, page })
}

/**
 * 监听文案输出，更新滚动条位置
 */
watch(() => chatStore.streamIndex, () => {
  handleScrollToBottom(300)
})

/**
 * 监听消息列表变化
 */
watch(() => chatStore.chatMessageList.length, (len) => {
  if (len) {
    // 新消息给一个出场动画
    const lastMessage = findLast(chatStore.chatMessageList)
    lastMessage.is_show = true
    setTimeout(() => {
      if (chatStore.chatTalkStatus !== chatTalkStatusEnums.noAsk) chatStore.streamIndex++
    }, 300)
  }
})

/**
 * 监听解析状态
 */
watch(() => props.fileAnalyzed, (val) => {
  if (val) {
    startBtnLoading.value = false
    showStartBtn.value = false
  } else {
    showStartBtn.value = true
  }
})

onMounted(async () => {
  // 清空现有文件历史记录
  chatStore.chatMessageList.splice(0, chatStore.chatMessageList.length)
  // 获取历史记录
  const messageList = await getMessageList(chatStore.chatType, chatStore.chatFileId)
  // 如果对话历史为空，说明初次对话，则获取引导词
  if (!messageList.length && chatStore.chatType === chatTypeEnums.randomTalk) {
    await sendChatInstructionMessage(chatStore.chatType)
  } else {
    chatStore.chatMessageList.push(...messageList)
  }
  if (chatStore.chatMessageList.length) {
    const aiAskMessage = findLast(chatStore.chatMessageList, (item) => item.message_type === messageTypeEnums.assistant && item.chat_id !== 0)
    chatStore.chatId = aiAskMessage?.chat_id || chatStore.chatId
    chatStore.chatFileId = aiAskMessage?.file_id || chatStore.chatFileId
  } else {
    showStartBtn.value = true
  }
  if (props.vectorDeleted) {
    const data = {
      content: $t(`You haven't opened the document recently. Please reload the requested PDF.`),
      is_ai_talk: true,
      message_type: messageTypeEnums.assistant,
      true_chat_type: chatTypeEnums.fileAnalyzeExpired
    }
    pushChatMessage(data)
  }
  nextTick(() => {
    handleScrollToBottom(0)
    emits('on-loaded')
  })
})

defineExpose({
  startBtnLoading,
  showStartBtn
})
</script>

<style scoped lang="scss">
.load-history-loading {
  height: 0.4rem;
  width: 100%;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  margin: 0 auto;
  :deep(.el-loading-mask) {
    // background: linear-gradient(180deg, #ffffff 0%, rgba(0,0,0,0) 95.92%);
    background: none;
  }
}
.chat-list {
  flex: 1;
  width: 100%;
  box-sizing: border-box;
  :deep(.scroll-wrap) {
    padding: 0 .16rem;
    .scroll-view {
      width: 100%;
      max-width: 9rem;
      margin: 0 auto;
    }
  }
  :deep(.scroll-view) {
    &::after {
      content: '';
      display: block;
      height: 15px;
    }
  }
  .chat-message-wrapper {
    margin-bottom: .32rem;
    width: max-content;
    max-width: 100%;
    transition: all .5s;
    opacity: 0;
    transform: translateY(100px);
    &.show {
      opacity: 1;
      transform: translateY(0);
    }
    &:last-child {
      margin-bottom: 0;
    }
    .chat-user {
      font-size: 0.14rem;
      color: var(--color-grey);
      display: flex;
      align-items: center;
      .icon-ai {
        width: 0.24rem;
      }
    }
    .chat-message {
      display: inline-block;
      max-width: 100%;
      font-size: .16rem;
      color: var(--color-black-dark);
      padding: .16rem;
      box-sizing: border-box;
      background-color: var(--color-white);
      border-radius: .12rem;
      margin-top: .08rem;
      box-shadow: 0px 4px 8px 0px #0000000A;
      &.chat-file-message {
        min-width: 3rem;
        width: 100%;
        .chat-message-content {
          padding-top: .12rem;
          :deep(span) {
            font-weight: bold;
            @include textColorGradient('90deg, #9E53FF 0%, #428EFF 100%', #9E53FF);
          }
        }
        .chat-file {
          background: var(--color-white);
          border-radius: .12rem;
          padding: .12rem;
          margin-bottom: .12rem;
          max-width: 100%;
          border: 1px solid var(--color-li-hover-bg);
          margin-left: 0;
          margin-right: 0;
          &::after {
            display: none;
          }
          :deep(.file-info) {
            .file-name-wrapper .file-name {
              font-weight: bold;
              color: var(--color-grey-light);
            }
            &::after {
              display: none;
            }
          }
        }
        .start-btn {
          width: 100%;
          height: .43rem;
          background: #9874FF;
          color: var(--color-white);
          border-radius: .08rem;
          margin-top: .24rem;
          font-size: .16rem;
          .logo-loading {
            margin-right: .08rem;
          }
        }
      }
      .chat-message-content {
        // white-space: pre;
        text-wrap: wrap;
        font-size: .14rem;
        line-height: .19rem;
        transition: all .1s;
        color: #242424;
        :deep(*) {
          margin: .16rem 0;
          word-wrap: break-word;
          &:first-child {
            margin-top: 0;
          }
          &:last-child {
            margin-bottom: 0;
          }
        }
        :deep(ol) {
          counter-reset: section;
          >li {
            list-style-type: none;
            padding-left: .18rem;
            position: relative;
            min-height: .18rem;
            &::before {
              counter-increment: section;
              content: counter(section) ".";
              padding-right: .05rem;
              position: absolute;
              left: 0rem;
              top: 0;
            }
          }
        }
        :deep(ul) {
          >li {
            list-style-type: none;
            padding-left: .18rem;
            position: relative;
            min-height: .18rem;
            &::before {
              content: " ";
              display: block;
              width: .05rem;
              height: .05rem;
              background: #242424;
              border-radius: 999px;
              position: absolute;
              left: .04rem;
              top: .06rem;
            }
          }
        }
        :deep(pre) {
          width: 100%;
          text-wrap: wrap;
        }
        :deep(h1), :deep(h2), :deep(h3) {
          font-size: .16rem;
        }
      }
      .chat-loading {
        display: flex;
        align-items: center;
        font-size: .14rem;
        .loading-icon {
          width: .18rem;
          height: .18rem;
          margin-right: .13rem;
        }
      }
      .message-footer-controls {
        --margin-top: .12rem;
        display: flex;
        .right-btn, .file-page-tip {
          margin-top: var(--margin-top);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: .08rem .12rem;
          border-radius: .08rem;
          background: none;
          border: 1px solid #ececec;
          font-size: .12rem;
        }
        .right-btn {
          margin-left: auto;
          cursor: pointer;
          &::before {
            content: '';
            display: inline-block;
            width: .24rem;
            height: .24rem;
          }
          &.btn-reload {
            &::before {
              background: url(@/assets/images/icon/icon-refresh-16.svg) center no-repeat;
            }
          }
          &.btn-continue {
            border: none;
            color: #5120DC;
            opacity: 0.6;
            &:hover {
              opacity: 0.8;
            }
            &:active {
              opacity: 1;
            }
            &::before {
              background: url(@/assets/images/icon/icon-continue-24.svg) center no-repeat;
            }
          }
        }
        .file-page-tip {
          background-color: #f0f0f0;
          border: none;
          color: #242424;
        }
      }
      .message-footer-pages {
        display: flex;
        flex-wrap: wrap;
        padding-top: .12rem;
        .btn-page {
          font-size: .12rem;
          line-height: .17rem;
          min-width: .28rem;
          box-sizing: border-box;
          text-align: center;
          padding: .06rem .1rem;
          background: #F0F0F0;
          color: #242424;
          border-radius: .06rem;
          margin-right: .04rem;
        }
      }
    }
    .message-controls {
      display: flex;
      justify-content: end;
      margin-left: auto;
      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: .24rem;
        height: .24rem;
        margin: 0 .05rem;
        position: relative;
        transition: all .3s;
        cursor: pointer;
        background: none;
        color: #8A8A8A;
        font-size: .14rem;
        text-wrap: nowrap;
        word-break: keep-all;
        &:last-child {
          margin-right: 0;
        }
        :deep(svg) {
          width: 100%;
          height: 100%;
          transition: all .3s;
        }
        &.hover-show {
          opacity: 0;
        }
        &.has-line {
          &::before {
            content: '';
            display: block;
            width: 1px;
            height: .16rem;
            background: #DADADA;
            position: absolute;
            top: 0;
            bottom: 0;
            right: -.05rem;
            margin: auto;
          }
        }
        &:hover {
          :deep(svg) {
            transform: scale(1.05);
          }
        }
      }
      .like, .unlike {
        :deep(svg path) {
          transition: all .3s;
        }
        &.active {
          :deep(svg path) {
            fill: var(--el-color-primary);
            stroke: var(--el-color-primary);
          }
        }
      }
    }
    &.from-user {
      width: max-content;
      margin-right: 0;
      margin-left: auto;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      .chat-user {
        justify-content: flex-end;
        color: #8A8A8A;
      }
      .chat-message {
        background: linear-gradient(95.07deg, #A360FF 2.85%, #8886FF 95.92%);
        .chat-message-content {
          color: var(--color-white);
          :deep(ul) {
            li {
              &::before {
                background-color: var(--color-white);
              }
            }
          }
        }
      }
    }
    &:hover {
      .message-controls {
        button {
          &.hover-show {
            opacity: 1;
          }
        }
      }
    }
  }
}
@media screen and (max-width: 900px) {
  .chat-list {
    .chat-message-wrapper {
      .message-controls {
        padding-right: .12rem;
      }
    }
  }
}
@media screen and (max-width: 500px) {
  .chat-list {
    .chat-message-wrapper {
      .chat-message {
        &.chat-file-message {
          max-width: calc(100vw - 0.16rem * 2);
          min-width: 3.4rem;
          .chat-file {
            .file-thumb {
              >img {
                width: 100px;
              }
            }
          }
        }
      }
    }
  }
}
</style>
