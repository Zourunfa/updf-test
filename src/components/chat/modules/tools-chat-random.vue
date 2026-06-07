<template>
  <Prompt position="top" v-model="visibilityStep1" class="tools-prompt step1" :click-outside-hidden="true">
    <p class="title">
      {{ $t('Guess you want to') }}
      <p class="tip">{{ $t('Here are some ideas to guide you') }}</p>
    </p>
    <ul class="tools-list">
      <li @click="handleChangeToolType(chatTypeEnums.summary)">
        <img src="@/assets/images/icon/icon-summarize-32.svg" v-svg-inline />
        {{ $t('Summarize') }}
      </li>
      <li @click="handleChangeToolType(chatTypeEnums.translate)">
        <img src="@/assets/images/icon/icon-translate-32.svg" v-svg-inline />
        {{ $t('Translate') }}
      </li>
      <li @click="handleChangeToolType(chatTypeEnums.explain)">
        <img src="@/assets/images/icon/icon-explain-32.svg" v-svg-inline />
        {{ $t('Explain') }}
      </li>
    </ul>
  </Prompt>
  <Prompt position="top" v-model="visibilityStep2" class="tools-prompt" :click-outside-hidden="true">
    <p class="title">
      <span class="back hover-translate" @click="show(true)">
        <img src="@/assets/images/icon/icon-back-24.svg" v-svg-inline />
      </span>
      {{ $t('Guess you want to') }}
      <p class="tip">{{ $t('Here are some ideas to guide you') }}</p>
    </p>
    <ul>
      <li>
        <img src="@/assets/images/icon/icon-translate-32.svg" v-svg-inline />
        {{ $t('Translate') }}
      </li>
      <li>
        <el-select v-model="chatStore.chatTargetLang" @change="handleSelectedLang" :fit-input-width="true">
          <el-option v-for="(lang, index) in langOptions" :key="index" :label="$t(lang.label)" :value="lang.value"></el-option>
        </el-select>
      </li>
    </ul>
  </Prompt>
</template>

<script setup>
import Prompt from '@/components/common/prompt.vue'
import { chatTypeEnums } from '@/enums/chat';
import { getDefaultTargetLang, getTragetLangOptions, sendChatInstructionMessage } from '@/services/chat-service';
import { chatStore } from '@/stores';
import { computed } from 'vue';
import { ref, reactive, onMounted } from 'vue';

// 两个窗口显示状态
const visibilityStep1 = ref(false)
const visibilityStep2 = ref(false)
// 当前是否是展示状态
const isShow = computed(() => visibilityStep1.value || visibilityStep2.value)
// 按页翻译选项
const langOptions = reactive([])

// 切换快捷指令
const handleChangeToolType = type => {
  const isSameType = chatStore.chatType === type
  visibilityStep1.value = false
  chatStore.chatType = type
  if (type === chatTypeEnums.translate) {
    visibilityStep2.value = true
  } else {
    chatStore.chatTargetLang = getDefaultTargetLang()
  }
  // 获取引导词
  if (!isSameType) sendChatInstructionMessage(type, chatStore.chatTargetLang)
}

// 选择语言后
const handleSelectedLang = lang => {
  chatStore.chatTargetLang = lang
  hide()
}

// 显示提示
const show = (fromStep1 = false) => {
  // 如果是翻译，则直接进入第二步，选择语言
  if (chatStore.chatType === chatTypeEnums.translate && !fromStep1) {
    visibilityStep1.value = false
    visibilityStep2.value = true
  } else {
    visibilityStep1.value = true
    visibilityStep2.value = false
  }
}

// 隐藏提示
const hide = () => {
  visibilityStep1.value = false
  visibilityStep2.value = false
}

onMounted(() => {
  langOptions.push(...getTragetLangOptions())
})

defineExpose({
  show,
  hide,
  isShow
})
</script>
<style scoped lang="scss">
@import 'tools-chat.scss';
</style>