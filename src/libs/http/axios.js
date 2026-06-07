import axios from 'axios'
import { ElMessage } from 'element-plus'
import i18n from '@/locale'
import { jsonBigIntParseWithString, jsonBigIntStringify } from '../tools'
import { setToken } from '@/services/account-service'
import { getDeviceId } from '../utils'
import { useAppStore } from '@/stores/modules/appStore'
import { useUserStore } from '@/stores/modules/userStore'

const { t } = i18n.global

// 由于后端返回的ID超过了js最大数字，需要在axios之前做处理，转换成字符串类型
axios.defaults.transformResponse.unshift(function (response) {
  return jsonBigIntParseWithString(response)
})

// 由于后端接收的大数字参数为int类型，所以需要发送前针对json字符串进行处理，比如：{"single_chat_id": "770325174443581400"} 需要转换成 {"single_chat_id": 770325174443581400}
axios.defaults.transformRequest.push(function (data) {
  if (!data) return data
  return jsonBigIntStringify(JSON.parse(data))
})

class HttpRequest {
  constructor() {
    this.queue = {}
    this.options = {}
  }

  /**
   * 获取基本配置信息
   * @returns 
   */
  getInsideConfig() {
    const config = {
      baseURL: this.getApiPrefix(),
      timeout: 30000,
      headers: this.getRequestHeaders(),
    }
    return config
  }

  /**
   * 用于请求前重写options参数的某些值
   * @param {*} options 
   * @returns 
   */
  resetOptions(options) {
    const userStore = useUserStore()
    // 如果是企业账号，接口会多一层company
    if (userStore.userInfo?.companyUser) {
      options.url = options.url.replace('/v1', '/v1/company')
    }
    return options
  }

  /**
   * 获取请求域名前缀
   */
  getApiPrefix() {
    const appStore = useAppStore()
    const env = import.meta.env
    const apiPrefixData = {
      ai: appStore.isCN ? env.VITE_API_PREFIX_CN : env.VITE_API_PREFIX_EN,
      account: appStore.isCN ? env.VITE_API_PREFIX_ACCOUNT_CN : env.VITE_API_PREFIX_ACCOUNT_EN,
      checkout: appStore.isCN ? env.VITE_API_PREFIX_CHECKOUT_CN : env.VITE_API_PREFIX_CHECKOUT_EN,
    }
    const apiPrefixType = this.options?.apiType || 'ai'
    const isDev = env.MODE === 'dev'
    let apiPrefix = apiPrefixData[apiPrefixType]
    apiPrefix = isDev ? env.VITE_API_PROXY_PATH : apiPrefix
    return apiPrefix
  }

  /**
   * 获取请求headers
   */
  getRequestHeaders() {
    const userStore = useUserStore()
    const appStore = useAppStore()
    return {
      'x-token': userStore.token,
      'Accept-Language': appStore.language,
      'Content-Type': 'application/json',
      'Device-Id': getDeviceId(),
      'Device-Type': 'WEB',
      'Product-Name': 'UPDF'
    }
  }

  destroy(url) {
    delete this.queue[url]
  }

  interceptors(instance, url) {
    // 请求拦截
    instance.interceptors.request.use(config => {
      this.queue[url] = true
      return config
    })
    // 响应拦截
    instance.interceptors.response.use(
      res => {
        // 流式数据直接返回
        if (this.options?.responseType === 'stream') {
          return res
        }
        const headers = res.headers
        // 如果token快过期了，会返回一个新的token用作自动续期
        if (headers['x-new-token'] && headers['x-new-expires-at']) {
          setToken(headers['x-new-token'], headers['x-new-expires-at'])
        }
        // 可以在定义接口时增加showError=false来不让自动显示错误信息
        const showError = res.config.showError === undefined ? true : res.config.showError
        const data = res.data
        this.destroy(url)
        // 登录信息失效
        if (data.code === 401) {
          // 清空token
          setToken('')
          if (showError) ElMessage.error(t(`http_error_${data.code}`))
          return Promise.reject(data)
        }
        if (data.code === 200) {
          return data
        } else {
          if (showError) {
            // 如果http code 对应的文案没有配置，则输出后台返回的文案
            if (t(`http_error_${data.code}`) !== `http_error_${data.code}`) {
              ElMessage.error(t(`http_error_${data.code}`))
            } else {
              ElMessage.error(data.msg)
            }
          }
          return Promise.reject(data)
        }
      },
      error => {
        console.log(error)
        // 可以在定义接口时增加showError=false来不让自动显示错误信息
        const showError = error.config?.showError === undefined ? true : error.config?.showError
        // if (error.message.includes('timeout')) {
        if (showError) ElMessage.error(t(`http_error_408`))
        // }
        const res = { code: 408, data: {}, msg: 'error' }
        return Promise.reject(res)
      }
    )
  }

  request(options) {
    this.options = options
    const instance = axios.create()
    const config = this.getInsideConfig()
    if (options.headers) {
      config.headers = Object.assign({}, config.headers, options.headers)
      delete options.headers
    }
    options = Object.assign({}, config, options)
    options = this.resetOptions(options)
    this.interceptors(instance, options.url)
    return instance(options)
  }
}

export default HttpRequest
