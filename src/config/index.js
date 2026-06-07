import { appStore } from '@/stores'
const env = import.meta.env
const websiteHostCom = env.VITE_WEBSITE_HOST_COM
const websiteHostCn = env.VITE_WEBSITE_HOST_CN

export default {
  $accountSdk: {}, // accountSdk会在services/init中定义，可在普通js文件中引用并使用
  tokenKey: 'x-token', // token存放localStorage的key
  tokenExpire: 30 * 60 * 60, // token过期秒数
  oss: {
    'cn-east': { // 中区
      prefix: env.VITE_OSS_PREFIX_CN, // oss 访问前缀
      region: env.VITE_OSS_REGION_CN, // oss 上传地区
    },
    'us-east': { // 美区
      prefix: env.VITE_OSS_PREFIX_EN,
      region: env.VITE_OSS_REGION_EN,
    }
  },
  getCheckoutUrl: function() { // 获取收银台地址
    const utmSource = appStore.utmSource
    const channel = appStore.channel
    if (appStore.isCN) {
      return env.VITE_CHECKOUT_CN + `/updf?platform=web_ai${utmSource}${channel}&isCN=1&routeName=updfAI`
    }
    const langWebSiteHome = this.localeLangs[appStore.language]?.websiteHome || this.localeLangs['en-US']?.websiteHome
    let websiteHostCom = appStore.language !== 'zh-CN' ? langWebSiteHome : this.localeLangs['en-US']?.websiteHome
    websiteHostCom += `pricing-individuals?platform=web_ai`
    if (utmSource) websiteHostCom += `&utm_source=${utmSource}`
    if (channel) websiteHostCom += `&channel=${channel}`
    return websiteHostCom
  },
  localeLangs: {
    // 目前支持的语言列表
    'zh-CN': {
      websiteHome: `${websiteHostCn}/`,
    },
    'en-US': {
      websiteHome: `${websiteHostCom}/`,
    },
    'de-DE': {
      websiteHome: `${websiteHostCom}/de/`,
    },
    'es-ES': {
      websiteHome: `${websiteHostCom}/es/`,
    },
    'fr-FR': {
      websiteHome: `${websiteHostCom}/fr/`,
    },
    'it-IT': {
      websiteHome: `${websiteHostCom}/it/`,
    },
    'ja-JP': {
      websiteHome: `${websiteHostCom}/jp/`,
    },
    'pt-BR': {
      websiteHome: `${websiteHostCom}/br/`,
    },
    'ko-KR': {
      websiteHome: `${websiteHostCom}/kr/`,
    },
    'ar-SA': {
      websiteHome: `${websiteHostCom}/ar/`,
    },
    'zh-HK': {
      websiteHome: `${websiteHostCom}/hk/`,
    },
  },
}
