import { appStore, userStore } from "@/stores"
import { tableFiles } from "../chat"
import { chatTypeEnums } from "@/enums/chat"

/**
 * 组装消息体
 * @param {Object} data 
 * @returns 
 */
export const getFileModleData = data => {
  const nowTime = new Date().getTime()
  return {
    "id": data?.id || nowTime,
    "size": data?.size || 0,
    'uid': userStore?.uid || 0,
    "node_path": data?.node_path || '',
    "show_name": data?.show_name || '',
    "current_page": data?.current_page || 1, // 当前所在页数
    "total_page": data?.total_page || 0, // 总页数
    "expiration": data.expiration || 0, // 文件过期时间
    "chat_type": data?.chat_type || chatTypeEnums.fileTalk, // 对话类型
    "target_lang": data?.target_lang || appStore.language, // 翻译语言
    "url": data.url,
    "updated_at": data?.updated_at || nowTime,
  }
}

/**
 * 获取已打开过的文件列表
 * @returns 
 */
export const getFilesInDB = (page = 1, pageSize = 20) => {
  return new Promise((resolve, reject) => {
    tableFiles.where('uid').equals(userStore?.uid).reverse().offset((page - 1) * pageSize).limit(pageSize).toArray().then((list) => {
      resolve(list)
    }).catch(err => {
      reject(err)
    })
  })
}

/**
 * 更新一条数据到本地
 * @param {*} id 文件ID
 * @param {*} data 文件数据
 */
export const updateFileToDB = (id, data) => {
  return new Promise((resolve, reject) => {
    tableFiles.where('id').equals(id).modify(data).then(() => {
      resolve(id)
    }).catch(err => {
      reject(err)
    })
  })
}

/**
 * 新增一条数据到本地缓存
 * @param {Object} data 
 * @returns 
 */
export const addFileToDB = data => {
  return new Promise((resolve, reject) => {
    tableFiles.add(data).then((id) => {
      console.log('删除本地储存成功')
      resolve(id)
    }).catch(err => {
      console.log('删除本地储存失败')
      reject(err)
    })
  })
}

/**
 * 删除一条数据从本地
 * @param {*} fileId 
 * @returns 
 */
export const delFileToDB = fileId => {
  return new Promise((resolve, reject) => {
    tableFiles.where('id').equals(fileId).delete().then((id) => {
      console.log('本地储存成功')
      resolve(id)
    }).catch(err => {
      console.log('本地储存失败')
      reject(err)
    })
  })
}
