import { getChatUsage } from "@/api/chat"
import { getUrlQuery } from "@/libs/tools"
import { setCookie, getCookie, getLocalStorage, setLocalStorage } from "@/libs/utils"
import i18n from "@/locale"
import { useAppStore } from "@/stores/modules/appStore"
import { useUserStore } from "@/stores/modules/userStore"


export const setUtmSource = (utmSource) => {
  setCookie('utmSource', utmSource, 30 * 24 * 60 * 60)
}

export const getUtmSource = () => {
  return getCookie('utmSource')
}

export const setChannel = (channel) => {
  setCookie('channel', channel, 30 * 24 * 60 * 60)
}

export const getChannel = () => {
  return getCookie('channel')
}

/**
 * 获取plan信息
 */
export const getPlanUsage = () => {
  // 初始化plan信息
  getChatUsage().then(({ data }) => {
    const userStore = useUserStore()
    Object.assign(userStore.planUsage, data)
  })
}

/**
 * 显示会员超限弹窗
 * @param {*} exceedType 超限类型
 */
export const showPlanExceedDialog = (exceedType = null) => {
  const appStore = useAppStore()
  appStore.planExceedVisibility = true
  if (exceedType) appStore.plandExceedType = exceedType
}


/**
 * 根据地址参数(key=language)，localstorage缓存(key=language)，浏览器语言设置和所在地区(国内or海外)获取默认界面语言值
 * 优先级：地址参数>localstorage>浏览器语言设置
 * @return {String} 返回语言值
 */
export const getDefaultAppLanguage = () => {
  const { messages } = i18n.global
  let supportLanguages = Object.keys(messages.value)
  const appStore = useAppStore()
  if (appStore.isCN) supportLanguages = ['zh-CN', 'en-US']
  const language = getUrlQuery('language') || getLocalStorage('language') || navigator.language.split(',')[0]
  // 如果url中有语言参数，则记录下来
  if (getUrlQuery('language')) {
    setLocalStorage('language', language)
  }
  const smallLanguage = language.split('-')[0]
  const currentLanguage = appStore.isCN ? 'zh-CN' : 'en-US'
  // 优先匹配完整格式：如en-US,再匹配短格式：如en
  for (const lang of supportLanguages) {
    if (lang.indexOf(language) >= 0) {
      return lang
    }
  }
  for (const lang of supportLanguages) {
    if (lang.indexOf(smallLanguage) >= 0) {
      return lang
    }
  }
  return currentLanguage
}