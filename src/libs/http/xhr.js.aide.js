import { isJsonStr, jsonBigIntParseWithString, jsonBigIntStringify } from '../tools' // 导入工具函数，用于处理JSON字符串和BigInt
import HttpRequest from './axios' // 导入HttpRequest类，用于处理HTTP请求

class HttpRequestXhr { // 定义HttpRequestXhr类
  constructor() { // 构造函数
    this.queue = {} // 初始化请求队列
    this.options = {} // 初始化请求选项
  }
  request(options) { // 定义request方法，接收请求选项
    this.options = options // 将传入的选项赋值给类的options属性
    return new Promise((resolve, reject) => { // 返回一个Promise对象
      const xhr = new XMLHttpRequest() // 创建一个XMLHttpRequest对象
      const Http = new HttpRequest() // 创建一个HttpRequest对象
      this.options = Http.resetOptions(this.options) // 重置请求选项
      const url = `${Http.getApiPrefix()}${this.options.url}` // 拼接请求URL
      const headers = Http.getRequestHeaders() // 获取请求头
      xhr.open(options.method.toLocaleUpperCase(), url, true) // 打开一个请求连接
      for (const key in headers) { // 遍历请求头
        xhr.setRequestHeader(key, headers[key]) // 设置请求头
      }
      let fullResponse = '', // 完整的响应数据
          lastResponse = '' // 最后一次的返回数据
      // 注册一个事件处理器，用于处理服务器的响应
      xhr.onload = () => {
        resolve(lastResponse) // 解析最后一次的返回数据
      }
      // 在出错时注册一个事件处理器
      xhr.onerror = (err) => {
        // 在这里处理网络错误
        reject(err) // 拒绝并返回错误
      }
      // 流式数据请求过程中回调
      xhr.onprogress = () => {
        // 每次返回的数据可能有三种情况
        // 1、完整的json字符串：{id:1, ...}
        // 2、连续两个完整的json字符串：{id:1, ...}\n{id:2, ...}
        // 3、不完整的json字符串(这种情况下次会返回剩下的json字符，需要将两次拼起来才算完整的json字符串)：{id:1, name: "小明",
        const chunkResponseText = xhr.responseText.substring(fullResponse.length) // 获取新的响应数据块
        console.log(chunkResponseText) // 打印新的响应数据块
        // 这里每一次返回的有可能是两个json字符串数组，比如：'{id:1, ...}\n{id:2, ...}'
        const chunkJsonStrArr = chunkResponseText.trim().split('\n') // 将新的响应数据块按换行符分割成数组
        // 本次返回的每个字串数据是否都是完整的json字符串
        let isRightJsonStr = true // 初始化标志位
        for (let i = 0; i < chunkJsonStrArr.length; i++) { // 遍历数组
          isRightJsonStr = isJsonStr(chunkJsonStrArr[i]) // 检查每个字符串是否是完整的json字符串
        }
        if (isRightJsonStr) { // 如果都是完整的json字符串
          fullResponse += chunkResponseText // 将新的响应数据块拼接到完整的响应数据中
          for (let i = 0; i < chunkJsonStrArr.length; i++) { // 遍历数组
            lastResponse = jsonBigIntParseWithString(chunkJsonStrArr[i]) // 解析每个json字符串
            if (this.options?.onprogress && typeof this.options.onprogress === 'function') { // 如果存在onprogress回调函数
              this.options.onprogress(lastResponse, xhr) // 调用onprogress回调函数
            }
          }
        }
      }
      xhr.send(jsonBigIntStringify(this.options.data || this.options.options)) // 发送请求数据
      if (this.options.oninit) { // 如果存在oninit回调函数
        this.options.oninit(xhr) // 调用oninit回调函数
      }
    })
  }
}

export default HttpRequestXhr // 导出HttpRequestXhr类
