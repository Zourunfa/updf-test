import { fileUpload } from "@/api/file"
import config from "@/config"
import OSS from 'ali-oss'

/**
 * 获取阿里云oss上传sdk客户端
 * 文档：https://help.aliyun.com/zh/oss/developer-reference/installation?spm=a2c4g.11186623.0.0.73397528t0TXOr#53d5374045ufo
 * @param {Object} credentials fileUpload接口返回的oss密钥token等信息
 * @param {Object} file fileUpload接口返回的file对象
 * @param {Object} uploadFileBody 获取上传文件对象，用于刷新oss密钥和token
 * @returns 
 */
export const getOSSClient = (credentials, file, uploadFileBody) => {
  const ossClient = new OSS({
    // yourRegion填写Bucket所在地域。以华东1（杭州）为例，Region填写为oss-cn-hangzhou。
    region: config.oss[file.region].region,
    // 从STS服务获取的临时访问密钥（AccessKey ID和AccessKey Secret）。
    accessKeyId: credentials.accessKeyId,
    accessKeySecret: credentials.accessKeySecret,
    // 从STS服务获取的安全令牌（SecurityToken）。
    stsToken: credentials.securityToken,
    // 刷新临时访问凭证的时间间隔，单位为毫秒。
    refreshSTSTokenInterval: (credentials.expiration - credentials.now) * 1000,
    refreshSTSToken: async () => {
    // 向您搭建的STS服务获取临时访问凭证。
      const uploadRes = await fileUpload(uploadFileBody)
      if (!uploadRes.data?.fast_upload) {
        return {
          accessKeyId: uploadRes.data.credentials.accessKeyId,
          accessKeySecret: uploadRes.data.credentials.accessKeySecret,
          stsToken: uploadRes.data.credentials.securityToken
        }
      }
    },
    // 填写Bucket名称。
    bucket: credentials.bucketName
  })
  return ossClient
}

/**
 * 返回文件在oss上的完整地址
 * @param {*} filePath 文件在oss上的路径
 * @param {*} fileRegion 文件所在oss区域
 * @returns 
 */
export const getOSSFileUrl = (filePath, fileRegion) => {
  return `${config.oss[fileRegion].prefix}${filePath}`
}

/**
 * 下载文件并转换为blob链接
 * @param {String} url 文件下载链接：参考文档：https://help.aliyun.com/zh/oss/developer-reference/preview-or-download-an-object?spm=a2c4g.11186623.0.0.637a5952xBvtw0
 * @typeof {Object} options
 * @property {Function} onProgress 下载进度回调
 * @property {Function} onSuccess 下载成功回调
 * @property {Function} onError 下载失败回调
 */
export const downloadToBlobUrl = (url, options = {}) => {
  const onProgress = options?.onProgress || null
  const onSuccess = options?.onSuccess || null
  const onError = options?.onError || null
  const xhr = new XMLHttpRequest()
  xhr.timeout = 30 * 60 * 1000 // 超市时间30分钟
  xhr.responseType = 'blob'
  xhr.open('GET', url, true)
  xhr.onprogress = (e) => {
    if (onProgress) onProgress(e.loaded)
  }
  xhr.onerror = (err) => {
    if (onError) onError(err)
  }
  xhr.onload = e => {
    if (e.currentTarget.status === 200) {
      console.log(e.srcElement.response)
      const blob = new Blob([e.srcElement.response], { type: 'image/png' })
      const fileUrl = URL.createObjectURL(blob)
      if (onSuccess) onSuccess(fileUrl)
    } else {
      if (onError) onError(e)
    }
  }
  xhr.send()
}