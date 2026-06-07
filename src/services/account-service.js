import { useChatStore } from "@/stores/modules/chatStore"
import { useFileStore } from "@/stores/modules/fileStore"
import { useUserStore } from "@/stores/modules/userStore"
import { getPlanUsage } from "./app-service"
import { useAppStore } from "@/stores/modules/appStore"
import { ElMessage } from "element-plus"
import i18n from "@/locale"
const { t } = i18n.global

export let accountSdk = null

export const isLogin = () => {
  return accountSdk.isLogin()
}

export const getToken = () => {accountSdk
  return accountSdk.getToken()
}

export const setToken = (token, expired) => {
  const userStore = useUserStore()
  userStore.token = token
  return accountSdk.setToken(token, expired)
}

export const getUidByToken = () => {
  return accountSdk.getUidByToken()
}

export const getUserInfo = () => {
  return accountSdk.getUserInfo()
}

export const showLogin = () => {
  accountSdk.showLogin()
}

export const hideLogin = () => {
  accountSdk.hideLogin()
}

export const showAccountCenter = () => {
  accountSdk.showAccountCenter()
}

export const refreshUserInfo = () => {
  accountSdk.refreshUserInfo()
}

export const getHeaderImg = () => {
  return accountSdk.getHeaderImg()
}

export const setUserStore = (token = null, userInfo = null) => {
  if (token || isLogin()) {
    const userStore = useUserStore()
    userStore.token = token || getToken() || userStore.token
    userStore.uid = userInfo?.uid || getUidByToken() || userStore.uid
    userStore.userInfo = userInfo || getUserInfo() || userStore.userInfo
    getHeaderImg().then(res => {
      userStore.userInfo.headerImg = res
    })
  }
}

export const logoutSuccess = () => {
  const userStore = useUserStore()
  const fileStore = useFileStore()
  const chatStore = useChatStore()
  userStore.token = ''
  userStore.uid = ''
  userStore.userInfo = {}
  fileStore.fileList.splice(0, 10000)
  chatStore.openedChatFiles.splice(0, 10000)
}

export const accountSdkInit = () => {
  const appStore = useAppStore()
  const userStore = useUserStore()
  let env = import.meta.env.MODE
  if (env === 'dev') {
    // 本地开发的话根据代理域名判断个人中心使用uat环境还是local环境
    env = 'test-local'
    if (import.meta.env.VITE_API_PREFIX.indexOf('uat-') >= 0) {
      env = 'uat'
    }
  }
  // eslint-disable-next-line no-undef
  accountSdk = new Accounts({
    autoShowLogin: false,
    env,
    isZh: appStore.isCN,
    language: appStore.language,
    productName: 'UPDF',
    loginFrom: 'updfAI',
    zIndex: 2000,
    logoutSuccess() {
      logoutSuccess()
    },
    loginSuccess({ data }) {
      const appStore = useAppStore()
      // 海外企业版暂不支持
      if (!appStore.isCN && data.userInfo?.companyUser) {
        ElMessage.error(t('Enterprise accounts are not supported at the moment.'))
        setToken('', 0)
        return false
      }
      setUserStore(data.token, data.userInfo)
      // 延迟100毫秒，防止token还没有设置成功导致请求时token为空
      setTimeout(() => {
        console.log(userStore.token)
        getPlanUsage()
      }, 100)
    },
    userInfoRefresh (data) {
      setTimeout(() => {
        setUserStore('', data)
      }, 100)
    }
  })
  setUserStore()
}
