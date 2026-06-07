import { isJsonStr, jsonBigIntParseWithString, jsonBigIntStringify } from '../tools'
import HttpRequest from './axios'

class HttpRequestXhr {
  constructor() {
    this.queue = {}
    this.options = {}
  }
  request(options) {
    this.options = options
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      const Http = new HttpRequest()
      this.options = Http.resetOptions(this.options)
      const url = `${Http.getApiPrefix()}${this.options.url}`
      const headers = Http.getRequestHeaders()
      xhr.open(options.method.toLocaleUpperCase(), url, true)
      for (const key in headers) {
        xhr.setRequestHeader(key, headers[key])
      }
      let fullResponse = '',
          lastResponse = '' // 最后一次的返回数据
      // 注册一个事件处理器，用于处理服务器的响应
      xhr.onload = () => {
        resolve(lastResponse)
      }
      // 在出错时注册一个事件处理器
      xhr.onerror = (err) => {
        // 在这里处理网络错误
        reject(err)
      }
      // 流式数据请求过程中回调
      xhr.onprogress = () => {
        // 每次返回的数据可能有三种情况
        // 1、完整的json字符串：{id:1, ...}
        // 2、连续两个完整的json字符串：{id:1, ...}\n{id:2, ...}
        // 3、不完整的json字符串(这种情况下次会返回剩下的json字符，需要将两次拼起来才算完整的json字符串)：{id:1, name: "小明",
        const chunkResponseText = xhr.responseText.substring(fullResponse.length)
        console.log(chunkResponseText)
        // 这里每一次返回的有可能是两个json字符串数组，比如：'{id:1, ...}\n{id:2, ...}'
        const chunkJsonStrArr = chunkResponseText.trim().split('\n')
        // 本次返回的每个字串数据是否都是完整的json字符串
        let isRightJsonStr = true
        for (let i = 0; i < chunkJsonStrArr.length; i++) {
          isRightJsonStr = isJsonStr(chunkJsonStrArr[i])
        }
        if (isRightJsonStr) {
          fullResponse += chunkResponseText
          for (let i = 0; i < chunkJsonStrArr.length; i++) {
            lastResponse = jsonBigIntParseWithString(chunkJsonStrArr[i])
            if (this.options?.onprogress && typeof this.options.onprogress === 'function') {
              this.options.onprogress(lastResponse, xhr)
            }
          }
        }
      }
      xhr.send(jsonBigIntStringify(this.options.data || this.options.options))
      if (this.options.oninit) {
        this.options.oninit(xhr)
      }
    })
  }
}

export default HttpRequestXhr
