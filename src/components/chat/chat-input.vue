<template>
  <div class="chat-input-wrapper" v-show="props.fileAnalyzed && !isTalking">
    <ToolsChatFile v-if="isFileChat" ref="refToolsChatFile" @on-send-message="handleSendMessage"></ToolsChatFile>
    <ToolsChatRandom v-else ref="refToolsChatRandom"></ToolsChatRandom>
    <Prompt class="plan-prompt" v-model="planIsExceedVisibility" position="top" :close-btn="false">
      <PlanExceed v-if="planIsExceedVisibility" exceed-type="chat_num" @on-close="planIsExceedVisibility = false"></PlanExceed>
    </Prompt>
    <div class="left-control controls" :class="{ 'themes-tag': isRandomTalkTools && props.showTools, 'focused': leftToolsFocused }" @click="handleTaggleTools(!leftToolsFocused)">
      <button class="btn-tools">
        <img src="@/assets/images/icon/icon-star-32.svg" v-svg-inline />
      </button>
      <template v-if="isRandomTalkTools && props.showTools">
        <span class="current-chat-type">{{ $t(chatStore.chatType) }}</span>
        <template v-if="chatStore.chatType === chatTypeEnums.translate">
          <span class="current-language">{{ chatStore.chatTargetLang }}</span>
          <span class="icon-down"></span>
        </template>
        <span @click.stop="handleResetChatType()" class="close"><img src="@/assets/images/icon/icon-close-prompt-24.svg" v-svg-inline /></span>
      </template>
    </div>
    <el-input ref="refInputMessage" v-model="inputMessage" size="small" :disabled="isTalking" :placeholder="$t('Ask something')" type="textarea" @keydown="handleEnterAutoSendMessage" :autosize="{ minRows: 1, maxRows: 5 }" class="message-input" />
    <div class="right-control controls">
      <p class="send-tip" v-show="btnSendIsDisabled">
        <img src="@/assets/images/icon/icon-enter.png" />
        {{ $t('Send') }}
        <img src="@/assets/images/icon/icon-wrap.png" />
        {{ $t('Newline') }}
      </p>
      <el-tooltip content="Start" placement="top" effect="dark" v-if="!props.fileAnalyzed">
        <button class="btn-send" @click="handleStartAnalysis"><img src="@/assets/images/icon/icon-send-start-40.svg" v-svg-inline /></button>
      </el-tooltip>
      <el-tooltip raw-content placement="top" effect="dark" v-else-if="!isTalking">
        <template #content><p v-html="textSendTooltip" class="send-tooltip"></p></template>
        <button class="btn-send" :class="{ disabled: btnSendIsDisabled }" @click="handleSendMessage()">
          <img src="@/assets/images/icon/icon-send-40.svg" class="btn-send-enable" v-svg-inline />
          <img src="@/assets/images/icon/icon-send-disabled-40.svg" class="btn-send-disabled" />
        </button>
      </el-tooltip>
    </div>
  </div>
  <div class="chat-input-wrapper stop" v-if="isTalking">
    <el-button class="btn-stop" @click="handleSendStop">
      <img class="btn-icon" src="@/assets/images/icon/icon-send-stop-24.svg" v-svg-inline />
      {{ $t('Stop') }}
    </el-button>
  </div>
</template>

<script setup>
import ToolsChatFile from '@/components/chat/modules/tools-chat-file.vue'
import ToolsChatRandom from '@/components/chat/modules/tools-chat-random.vue'
import Prompt from '@/components/common/prompt.vue'
import PlanExceed from '@/components/user/plan-exceed.vue'
import { chatTalkStatusEnums, chatTypeEnums } from '@/enums/chat'
import { errorCodeEnums, planExceedTypeEnums } from '@/enums/base'
import { sendMessage, stopReadingTalk } from '@/services/chat-service'
import { chatStore } from '@/stores';
import { computed, ref } from 'vue'
import { getCurrentInstance } from 'vue';
import { shallowRef } from 'vue'
import { watch } from 'vue'
import { showPlanExceedDialog } from '@/services/app-service'
import { onMounted } from 'vue'
import { onUnmounted } from 'vue'
import { getDefaultTargetLang } from '@/services/chat-service'
const { $t, $bus } = getCurrentInstance().proxy
const props = defineProps({
  fileAnalyzed: { // 文件是否已解析
    type: Boolean,
    default: false,
  },
  vectorDeleted: { // 文件解析状态是否已超过14天被删除
    type: Boolean,
    default: false,
  },
  showTools: { // 是否显示快捷工具
    type: Boolean,
    default: true,
  }
})

const emits = defineEmits(['om-send-message', 'on-re-analysis'])

// 会员额度超出限制
const planIsExceed = shallowRef(false)
const planIsExceedVisibility = ref(false)
const handlePlanExceed = () => {
  if (document.body.clientWidth < 600) {
    showPlanExceedDialog(planExceedTypeEnums.chat_num)
  } else {
    planIsExceed.value = true
    planIsExceedVisibility.value = true
  }
}

const textSendTooltip = $t('Send<span class="tooltip-span">Enter</span>')

// 文件对话和自由对话工具组件
const refToolsChatFile = ref(null)
const refToolsChatRandom = ref(null)
// 问答内容
const inputMessage = ref('')
// 输入框对象
const refInputMessage = ref(null)
// 是否禁用发送按钮
const btnSendIsDisabled = computed(() => inputMessage.value.trim().length <= 0)
// 是否是文件对话
const isFileChat = computed(() => chatStore.chatFileId > 0)
// 是否是快捷指令的自由对话
const isRandomTalkTools = computed(() => !isFileChat.value && chatStore.chatType !== chatTypeEnums.randomTalk)
// 是否正在对话中
const isTalking = computed(() => chatStore.chatTalkStatus !== chatTalkStatusEnums.noAsk)
// 左侧工具栏是否展开状态
const leftToolsFocused = computed(() => {
  const refToolsEl = isFileChat.value ? refToolsChatFile : refToolsChatRandom
  return refToolsEl?.value?.isShow || false
})
// 展示工具
const handleTaggleTools = show => {
  if (isTalking.value) return false
  setTimeout(() => {
    const refToolsEl = isFileChat.value ? refToolsChatFile : refToolsChatRandom
    if (show) {
      refToolsEl.value.show()
    } else {
      refToolsEl.value.hide()
    }
  }, 10)
}

// 重置对话类型
const handleResetChatType = () => {
  handleTaggleTools(false)
  chatStore.chatType = isFileChat.value ? chatTypeEnums.fileTalk : chatTypeEnums.randomTalk
}

/**
 * 按下enter键时自动发送
 */
const handleEnterAutoSendMessage = async event => {
  if (event.keyCode === 13 && !event.shiftKey) {
    event.preventDefault();
    handleSendMessage()
  }
}

/**
 * 发送消息
 * @param {Object} messageBody 工具等触发的组装好的消息体，比如按页总结翻译等
 */
const handleSendMessage = async (messageBody = null) => {
  // debugger
  const message = inputMessage.value
  if (!messageBody && btnSendIsDisabled.value) return false
  // 已经超出限制
  if (planIsExceed.value) {
    handlePlanExceed()
    return false
  }
  // 清空输入框内容
  inputMessage.value = ''
  // 除翻译模式以外，其余默认目标语言和浏览器一致
  const defaultTargetLang = chatStore.chatType === chatTypeEnums.translate ? chatStore.chatTargetLang : getDefaultTargetLang()
  const body = messageBody?.chat_type ? messageBody : { content: message, target_lang: defaultTargetLang }
  // 如果文件解析状态已失效，需要先重新解析，然后自动发送该消息
  if (props.vectorDeleted) {
    emits('on-re-analysis', chatStore.chatFileId, body)
    return false
  }
  sendMessage(body).then(res => {
    // 超出会话限制
    if (res.code === errorCodeEnums.chat_num_exceed) {
      handlePlanExceed()
      return false
    }
    console.log(res, '回答成功-----------')
    // 按页总结和翻译并不是每次都全部翻译，比如需要翻译1-10页，ai每次只会翻译1-3页，则应该自动执行下一批翻译
    if (res.actual_end_page && res.actual_end_page < res.end_page) {
      body.chat_type = res.true_chat_type
      body.auto_send = 1
      body.page = res.actual_end_page + 1
      body.end_page = res.end_page
      if (body.content) delete body.content
      handleSendMessage(body)
    } else {
      chatStore.chatTalkStatus = chatTalkStatusEnums.noAsk
      // 回答完成自动聚焦
      setTimeout(() => {
        document.querySelector('.message-input textarea').focus()
      }, 100)
    }
  })
}

/**
 * 停止解析或者停止回答
 */
const handleSendStop = () => {
  stopReadingTalk()
}

defineExpose({
  planIsExceed,
  planIsExceedVisibility,
  handleSendMessage
})

onMounted(() => {
  $bus.on('on-regenerate', (messageBody) => handleSendMessage(messageBody))
})
onUnmounted(() => {
  $bus.off('on-regenerate')
})
</script>

<style lang="scss" scoped>
.send-tooltip {
  :deep(.tooltip-span) {
    padding: .02rem .06rem;
    border-radius: .04rem;
    background: rgba($color: #fff, $alpha: 0.14);
    transform: translateX(0.05rem);
    display: inline-block;
  }
}

.begin-btn {
  width: 100%;
  padding: .12rem 0;
  color: #fff;
  border-radius: .08rem;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  background: var(--color-purple);
}
.chat-input-wrapper {
  max-width: 9rem;
  padding: .08rem;
  margin: 0 auto;
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  align-items: center;
  height: max-content;
  background: var(--color-white);
  border-radius: .12rem;
  box-shadow: 0px 4px 8px 0px #0000000A;
  position: relative;
  .send-tip {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: .12rem;
    color: var(--color-grey-tip);
    img {
      height: .15rem;
      &:last-child {
        margin: 0 .03rem;
      }
    }
  }
  .message-input {
    display: flex;
    align-items: center;
    flex: 1;
    width: max-content;
    max-width: 100%;
    font-size: .14rem;
    :deep(.el-textarea__inner) {
      box-shadow: none;
      background: none;
      resize: none;
      // // 隐藏滚动条
      -ms-overflow-style: none;
      scrollbar-width: none;
      scrollbar-color: transparent transparent;
      -ms-overflow-style: none;
      &::-webkit-scrollbar {
        display: none;
      }
    }
  }
  .controls {
    button {
      height: .32rem;
      border: none;
      background: none;
      margin: 0 6px;
      cursor: pointer;
      transition: all .5s;
      &:focus-visible {
        outline: none;
      }
      svg {
        max-width: 100%;
        max-height: 100%;
      }
      svg:focus {
        outline: none;
      }
    }
    &.left-control {
      display: flex;
      height: .31rem;
      margin-left: 0;
      position: relative;
      margin-bottom: auto;
      border-radius: .06rem;
      transition: all .3s;
      border: 1px solid transparent;
      &.btn-tools {
        position: relative;
      }
      &.themes-tag {
        display: flex;
        justify-content: center;
        align-items: center;
        background: var(--color-prompt-bg);
        border-color: var(--color-li-hover-bg);
        font-size: .14rem;
        padding-right: .09rem;
        cursor: pointer;
        .current-chat-type {
          padding-right: .04rem;
        }
        .current-language {
          padding: .025rem .08rem;
          background: rgba($color: #000000, $alpha: 0.08);
          border-radius: .04rem;
          position: relative;
        }
        .icon-down {
          display: block;
          width: .06rem;
          height: .04rem;
          margin-left: .09rem;
          transition: all .3s;
          background: url(@/assets/images/icon/icon-down-6.svg) center no-repeat;
        }
      }
      &.focused {
        .icon-down {
          transform: rotate(180deg);
        }
      }
      .close {
        width: .18rem;
        height: .18rem;
        position: absolute;
        right: -.09rem;
        top: -.09rem;
        :deep(svg) {
          width: 100%;
          height: 100%;
        }
      }
    }
    &.right-control {
      display: flex;
      height: .33rem;
      align-items: center;
      margin-right: 0;
      margin-top: auto;
      .btn-send {
        position: relative;
        width: .32rem;
        svg, img {
          width: 100%;
          height: 100%;
          transition: all .5s;
        }
        .btn-send-enable {
          transition: all .3s;
        }
        .btn-send-disabled {
          position: absolute;
          left: 0;
          top: 0;
          opacity: 0;
          transition: all .3s;
        }
        &.disabled {
          .btn-send-enable {
            opacity: 0;
          }
          .btn-send-disabled {
            opacity: 1;
          }
        }
        &:hover {
          >svg {
            opacity: .7;
          }
        }
      }
    }
  }
  &.stop {
    background: none;
    box-shadow: none;
    .btn-stop {
      height: .4rem;
      border: 1px solid #EAEAEA;
      box-shadow: 0px 4px 8px 0px #0000000A;
      border-radius: .12rem;
      font-size: .14rem;
      color: var(--color-grey-light);
      .btn-icon {
        margin-right: .04rem;
      }
    }
  }
}
@media screen and (max-width: 800px) {
  .chat-input-wrapper {
    .send-tip {
      display: none;
    }
  }
}
</style>
