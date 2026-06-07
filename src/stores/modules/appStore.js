import { getUrlQuery } from '@/libs/tools'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAppStore = defineStore('app', () => {
  const language = ref('zh-CN')
  // const language = ref('en-US')
  const utmSource = ref('')
  const channel = ref('')
  const isDevelopment = import.meta.env.MODE === 'dev'
  const isProduction = import.meta.env.MODE === 'prod'
  const hostname = location.hostname
  // 是否是国内环境
  const isCN = ref(false)
  if (isDevelopment) { // 本地开发使用参数方式
    isCN.value = !getUrlQuery('isCN') || getUrlQuery('isCN') === '1'
  } else if (isProduction) { // 正式环境：updf.ai 为海外环境，否则为国内环境
    isCN.value = hostname.indexOf('ai.updf.cn') >= 0
  } else { // 测试环境：local为国内，uat为海外
    isCN.value = hostname.indexOf('local-') >= 0
  }
  // 是否是在移动端
  const isInMobile = ref(false)
  if (window.innerWidth <= 900) {
    isInMobile.value = true
  }
  const schemeName = 'winupdf'
  const deviceId = ref('')
  // 文件超限提示
  const planExceedVisibility = ref(false)
  // 上传超额错误类型
  const plandExceedType = ref('file_num')
  return {
    language,
    utmSource,
    channel,
    isCN,
    schemeName,
    deviceId,
    planExceedVisibility,
    plandExceedType,
    isInMobile,
  }
})