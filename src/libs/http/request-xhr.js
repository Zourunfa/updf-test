import HttpRequestXhr from './xhr'

// 使用方式（本方法只适用流式json数据返回格式的请求）
// import HttpXhr from '@/libs/http/request-xhr'
// export const getEmailCaptcha = data => { // 发送邮箱验证码
//   return HttpXhr.request({
//     url: '/v1/user/emailCaptcha',
//     data,
//     apiType: 'ai', // 选填：接口前缀：ai，account， checkout，默认：ai
//     showError: false, // 选填：设置为false遇到错误时就不会自动显示错误信息了
//     onprogress (chunkResponse, xhr) { // 请求过程中的回调, xhr 参数可用于处理终止请求等
//       console.log(chunkResponse)
//     },
//     method: 'post'
//   })
// }

export default new HttpRequestXhr()
