<template>
  <Prompt position="top" v-model="visibilityStep1" class="tools-prompt step1" :click-outside-hidden="true">
    <p class="title">
      {{ $t('Guess you want to') }}
      <p class="tip">{{ $t('Here are some ideas to guide you') }}</p>
    </p>
    <ul class="tools-list">
      <li @click="handleChangeToolType(chatTypeEnums.fileSummary)">
        <img src="@/assets/images/icon/icon-summarize-32.svg" v-svg-inline />
        {{ $t('Summarize by Page') }}
      </li>
      <li @click="handleChangeToolType(chatTypeEnums.fileTranslate)">
        <img src="@/assets/images/icon/icon-translate-32.svg" v-svg-inline />
        {{ $t('Translate by Page') }}
      </li>
    </ul>
    <p class="tip tip02">{{ $t('Last used') }}</p>
    <ul>
      <li @click="handleSendToolMessage(chatTypeEnums.fileSummary, chatStore.chatFile?.current_page)">
        <img src="@/assets/images/icon/icon-summarize-32.svg" v-svg-inline />
        {{ $t('Summarize Page') }} <span class="current-page">{{ chatStore.chatFile?.current_page }}</span>
        <span class="language-flag">{{ chatStore.chatTargetLang }}</span>
      </li>
      <li @click="handleSendToolMessage(chatTypeEnums.fileTranslate, chatStore.chatFile?.current_page)">
        <img src="@/assets/images/icon/icon-translate-32.svg" v-svg-inline />
        {{ $t('Translate Page') }} <span class="current-page">{{ chatStore.chatFile?.current_page }}</span>
        <span class="language-flag">{{ chatStore.chatTargetLang }}</span>
      </li>
    </ul>
  </Prompt>
  <Prompt position="top" v-model="visibilityStep2" class="tools-prompt step2" :click-outside-hidden="true">
    <p class="title">
      <span class="back hover-translate" @click="show()">
        <img src="@/assets/images/icon/icon-back-24.svg" v-svg-inline />
      </span>
      {{ chatType === chatTypeEnums.fileSummary ? $t('Summarize by Page') : $t('Translate by Page') }}
    </p>
    <ul>
      <li>
        <el-select v-model="chatStore.chatTargetLang" :fit-input-width="true">
          <el-option v-for="(lang, index) in langOptions" :key="index" :label="$t(lang.label)" :value="lang.value"></el-option>
        </el-select>
      </li>
      <li class="select-page">
        <el-input-number class="page-number" v-model="page" :min="1" :max="totalPage" controls-position="right"/>
        -
        <el-input-number class="page-number" v-model="endPage" :min="1" :max="totalPage" controls-position="right" @change="handleChangeEndPage"/>
        <el-button class="send-btn" type="primary" @click="handleSendToolMessage(chatType, page, endPage)">{{ $t('Go') }}</el-button>
      </li>
    </ul>
  </Prompt>
</template>

<script setup>
import Prompt from '@/components/common/prompt.vue'
import { formatTextEnums } from '@/enums/base';
import { chatTypeEnums } from '@/enums/chat'
import { sprintf } from '@/libs/tools';
import { getTragetLangOptions } from '@/services/chat-service';
import { chatStore } from '@/stores';
import { onMounted } from 'vue';
import { onUnmounted } from 'vue';
import { computed } from 'vue';
import { getCurrentInstance } from 'vue';
import { ref, reactive, watch } from 'vue';

const { $t, $bus } = getCurrentInstance().proxy

const emits = defineEmits(['on-plan-exceed', 'on-send-message'])

// 两个窗口显示状态
const visibilityStep1 = ref(false)
const visibilityStep2 = ref(false)
const chatType = ref('')
// 当前是否是展示状态
const isShow = computed(() => visibilityStep1.value || visibilityStep2.value)
// 按页翻译选项
const langOptions = reactive([])
// 页数
const page = ref(1)
const endPage = ref(0)
const totalPage = computed(() => chatStore.chatFile.total_page)

// 显示提示
const show = (defaultChatType = null, defaultPage = 1, defaultEndPage = null) => {
  console.log(defaultEndPage)
  if (defaultChatType) {
    chatType.value = defaultChatType
    page.value = defaultPage
    visibilityStep1.value = false
    visibilityStep2.value = true
  } else {
    visibilityStep1.value = true
    visibilityStep2.value = false
  }
  if (defaultEndPage) {
    endPage.value = defaultEndPage
  }
}
// 隐藏提示
const hide = () => {
  visibilityStep1.value = false
  visibilityStep2.value = false
}

const handleChangeToolType = type => {
  visibilityStep1.value = false
  visibilityStep2.value = true
  chatType.value = type
}

// 开始放送消息
const handleSendToolMessage = (chatType, selectedPage, selectedEndPage = null, autoSend = false) => {
  let trueChatType = chatType
  // 如果开始和结束页数相同，则按照单页的来处理
  if (!selectedEndPage || selectedPage === selectedEndPage) {
    if (chatType === chatTypeEnums.fileSummary) {
      trueChatType = chatTypeEnums.filePageSummary
    } else if (chatType === chatTypeEnums.fileTranslate) {
      trueChatType = chatTypeEnums.filePageTranslate
    }
  }
  // 如果开始页数>结束页数，则把两个值反过来
  if (selectedEndPage) {
    if (selectedPage > selectedEndPage) {
      const pageTemp = selectedPage
      selectedPage = selectedEndPage
      selectedEndPage = pageTemp
      page.value = selectedPage
      endPage.value = selectedEndPage
    }
  }
  const content = sprintf($t(formatTextEnums[trueChatType]), selectedPage, selectedEndPage) || ''
  const messageBody = {
    content,
    auto_summary: 0,
    chat_type: chatType,
    page: selectedPage,
    end_page: selectedEndPage || selectedPage,
    auto_send: autoSend ? 1 : 0
  }
  hide()
  emits('on-send-message', messageBody)
}

// 限制最大页数(不能小于开始页数)
const handleChangeEndPage = () => {
  let res = endPage.value
  if (res < page.value) {
    res = page.value
  }
  if (res !== endPage.value) {
    endPage.value = res
  }
}

watch(() => [visibilityStep1.value, visibilityStep2.value], () => {
  if (!endPage.value) endPage.value = totalPage.value
})

defineExpose({
  show,
  hide,
  isShow
})

onMounted(() => {
  langOptions.push(...getTragetLangOptions())
  // 继续总结
  $bus.on('on-continue', data => show(data.chatType, data.page, totalPage.value))
  // 重新生成
  $bus.on('on-tools-regenerate', (args) => handleSendToolMessage(...args))
})
onUnmounted(() => {
  $bus.off('on-continue')
  $bus.off('on-tools-regenerate')
})
</script>

<style lang="scss" scoped>
@import 'tools-chat.scss';
</style>