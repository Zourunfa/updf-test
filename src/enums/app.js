import { appStore } from '@/stores'
import router from '@/router'
import config from '@/config'

// 跳转出去时公共的参数
const commonQuery = {}
if (appStore.subPid) commonQuery.subPid = appStore.subPid
if (appStore.channel) commonQuery.channel = appStore.channel
if (appStore.utmSource) commonQuery.utm_source = appStore.utmSource
const $route = router.currentRoute.value
if ($route.query?.utm_medium) commonQuery.utm_medium = $route.query?.utm_medium
if ($route.query?.utm_campaign) commonQuery.utm_campaign = $route.query?.utm_campaign

let commonQueryStr = Object.keys(commonQuery)
  .map(key => `${key}=${commonQuery[key]}`)
  .join('&')
commonQueryStr = commonQueryStr ? `?${commonQueryStr}` : ''

const websiteHome = appStore.isCN ? config.localeLangs['zh-CN']?.websiteHome : config.localeLangs[appStore.language]?.websiteHome || config.localeLangs['en-US']?.websiteHome

export default {
  websiteUrl: {
    // 官网链接
    webHome: `${websiteHome}${commonQueryStr}`, //官网首页
    // 底部链接
    privacyPolicy: `${websiteHome}privacy-policy/${commonQueryStr}`, //privacy-policy
    licenseAgreement: `${websiteHome}license-agreement/${commonQueryStr}`, //license-agreement
    softwareSubscriptionAgreement: `${websiteHome}software-subscription-agreement/${commonQueryStr}`, //software-subscription-agreement
    cookies: `${websiteHome}cookies/${commonQueryStr}`, //cookies
    refundPolicy: `${websiteHome}refund-policy/${commonQueryStr}`, //refund-policy
    policyLzsm: `${websiteHome}policy-lzsm/${commonQueryStr}`, //policy-lzsm
  }
}
