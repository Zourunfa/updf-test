<template :key="refreshKey">
  <img v-if="language === 'zh-CN'" src="@/assets/images/icon/flag/zh-cn.svg" />
  <img v-else-if="language === 'en'" src="@/assets/images/icon/flag/en.svg" />
</template>

<script setup>
import { computed, ref, watch } from 'vue'
// 根据语言显示对应国家旗帜
const props = defineProps({
  language: { // 语言
    type: String,
    default: 'en'
  }
})
const refreshKey = ref(0)
const language = computed(() => props.language)
watch(() => language.value, () => {
  refreshKey.value++
})
</script>
