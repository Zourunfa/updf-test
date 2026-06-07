import { useAppStore } from "@/stores/modules/appStore"
import i18n from '@/locale'
import { getDefaultAppLanguage } from '@/services/app-service'
import { getUrlQuery, isSafari } from '@/libs/tools'
import { getLocalStorage, getSessionStorage, setLocalStorage, setSessionStorage } from '@/libs/utils'
import eruda from "eruda"

export const appInit = () => {
  // 设置默认语言
  const appStore = useAppStore()
  const { locale } = i18n.global
  let currentLanguage = getDefaultAppLanguage()
  locale.value = currentLanguage
  appStore.language = currentLanguage
  const htmlClass = [currentLanguage]
  // 特殊浏览器单独处理
  if (isSafari()) {
    htmlClass.push('safari')
  }
  const html = document.querySelector('html')
  html.classList.add(...htmlClass)
  html.setAttribute('lang', currentLanguage)
  // 调试模式
  if (getUrlQuery('debug') === '1') {
    eruda.init()
  }
  // 设置来源参数
  const utmSource = getUrlQuery('utm_source') || getLocalStorage('utm_source')
  if (utmSource) {
    appStore.utmSource = utmSource
    setLocalStorage('utm_source', utmSource)
  }
  const channel = getUrlQuery('channel') || getSessionStorage('channel')
  if (channel) {
    appStore.channel = channel
    setSessionStorage('channel', channel)
  }
}
