import Base64 from 'base-64'
import SparkMD5 from 'spark-md5'
import utf8 from 'utf8'
import { useAppStore } from '@/stores/modules/appStore'
import { getUrlQuery } from './tools'

/**
 * 设置本地缓存
 * @param {*} key 
 * @param {*} value 
 */
 export const setLocalStorage = (key, value) => {
  if (!value) localStorage.removeItem(key)
  else localStorage.setItem(key, value)
}

/**
 * 获取本地缓存
 * @param {String} key 
 * @returns {String}
 */
export const getLocalStorage = key => {
  return localStorage.getItem(key)
}

/**
 * 设置或删除sessionStorage
 * @param {*} key 
 * @param {*} value 
 */
export const setSessionStorage = (key, value) => {
  if (!value) sessionStorage.removeItem(key)
  else sessionStorage.setItem(key, value)
}

/**
 * 获取sessionStorage
 * @param {*} key 
 * @returns 
 */
export const getSessionStorage = key => {
  return sessionStorage.getItem(key)
}

/**
 * 获取cookie
 * @param {*} key
 * @returns
 */
export const getCookie = key => {
  const cookie = document.cookie
  const cookieArr = cookie.split('; ')
  for (let i = 0; i < cookieArr.length; i++) {
    const arr = cookieArr[i].split('=')
    if (arr[0] === key) {
      if (arr[1]) return arr[1]
    }
  }
  return ''
}

/**
 * 设置cookie，如需删除cookie，过期时间设置为0或value设置为空即可
 * @param {*} key
 * @param {*} value
 * @param {*} expiredSeconds 过期秒数，默认false为会话期内
 */
export const setCookie = (key, value, expiredSeconds = false) => {
  var expiredAt = new Date()
  if (value === '') expiredSeconds = -1
  expiredAt.setTime(expiredAt.getTime() + expiredSeconds * 1000)
  if (expiredSeconds === false) {
    document.cookie = key + '=' + value + ';path=/'
  } else {
    document.cookie = key + '=' + value + ';expires=' + expiredAt.toGMTString() + ';path=/'
  }
}

/**
 * 获取指定路由的完整地址
 * @param {*} routeName 路由名称
 * @param {*} query 地址里?后面的参数
 * @param {*} params 地址里的参数，如：/callback/:orderNo
 * @returns 完整路由地址
 */
export const getRouteLink = (routeName, query = {}, params = {}) => {
  const currentHost = `${location.protocol}//${location.host}`
  return currentHost + router.resolve({ name: routeName, query, params }).href
}

/**
 * 跳转到软件，协议默认为updf://，协议名称updf可由客户端引入链接时通过传参schemeName=updf来自定义
 * @param {String} action 操作类型
 * @param {Object} params 参数:其中如果有key为data的会自动转为base64加密后的json格式，
 *                        除data参数可以为object以外，其他参数值必须是字符串或数字
 *                        比如:params={data:{name:'小明'}},最终跳转为updf://xxx?data=eyJuYW1lIjoi5bCP5piOIn0=
 * 最终地址格式为：updf://{actionName}?{key1}={value1}
 */
export const redirectApp = (action, params) => {
  const urlQueryArr = []
  for (let i in params) {
    let value = params[i]
    if (i === 'data') {
      value = Base64.encode(utf8.encode(JSON.stringify(value)))
    }
    urlQueryArr.push(`${i}=${value}`)
  }
  const appStore = useAppStore()
  const schemeName = appStore.schemeName
  location.href = `${schemeName}://${action}?` + urlQueryArr.join('&')
}

/**
 * 计算文件md5值
 * @param {File} file file对象
 * @returns {String} 文件hash值
 */
export const getFileHash = file => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = function(event) {
      const fileData = event.target.result
      const spark = new SparkMD5.ArrayBuffer()
      spark.append(fileData)
      const hashHex = spark.end()
      resolve(hashHex)
    }
    reader.onerror = function(event) {
      console.log(event)
      reject(event?.target?.result)
    }
    reader.readAsArrayBuffer(file) 
  })
}

/**
 * 获取和生成客户端唯一ID
 * @returns 返回md5加密后的userAgent信息
 */
export const getDeviceId = () => {
  let deviceId = getLocalStorage('deviceId')
  if (deviceId) return deviceId
  const userAgent = navigator.userAgent
  const md5Obj = new SparkMD5.ArrayBuffer()
  md5Obj.append(userAgent)
  deviceId = md5Obj.end()
  setLocalStorage('deviceId', deviceId)
  return deviceId
}
