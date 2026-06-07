import { tableMessages } from '@/db/chat.js'
import { chatTypeEnums } from '@/enums/chat'
import { chatStore, userStore } from '@/stores'

/**
 * 组装消息体
 * @param {Object} data 
 * @returns 
 */
export const getMessageModleData = data => {
  const nowTime = new Date().getTime()
  return {
    "id": data?.id || nowTime,
    "file_id": data?.file_id || chatStore.chatFileId,
    "chat_id": data?.chat_id || 0,
    "is_ai_talk": data?.is_ai_talk || false, // 是否是ai返回的，用于判断是否可点赞等操作（不包含提示语等）
    "is_stoped": false, // 是否中途暂停了
    "is_show": false, // 新消息默认隐藏，给一个出场动画
    "size": data?.size || 0,
    "single_chat_id": data?.single_chat_id || nowTime,
    "uid": data?.uid || userStore.uid,
    "company_id": data?.company_id || userStore.companyId,
    "chat_type": data?.chat_type || chatStore.chatType,
    "true_chat_type": data?.true_chat_type || data?.chat_type || chatStore.chatType,
    "message_type": data.message_type,
    "partial_content": "",
    "content": data.content,
    "content_empty": 0,
    "org_file_content": data.org_file_content || [],
    "cost_token": data.cost_token || 0,
    "created_at": data.created_at || parseInt(nowTime / 1000),
    "auto_summary": data.auto_summary || 0,
    "liked": data.liked || 0,
    "target_lang": data.target_lang || '',
    "page": data.page || 0,
    "end_page": data.end_page || 0,
    "actual_end_page": data.actual_end_page || data.page,
  }
}

/**
 * 从缓存获取对话历史
 * @param {*} fileId 
 * @returns {Promise}
 */
export const getMessagesFromDB = (fileId, page = 1, pageSize = 100) => {
  return new Promise((resolve, reject) => {
    tableMessages.where('file_id').equals(fileId).filter(message => message.uid === userStore.uid).reverse().offset((page - 1) * pageSize).limit(pageSize).toArray().then((list) => {
      resolve(list?.reverse())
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
export const addMessageToDB = data => {
  return new Promise((resolve, reject) => {
    tableMessages.add(data).then((id) => {
      console.log('本地储存成功', id, data)
      resolve(id)
    }).catch(err => {
      console.log('本地储存失败', data)
      reject(err)
    })
  })
}

/**
 * 新增多条数据到本地缓存
 * @param {Array} data 
 * @returns 
 */
export const addManyMessageToDB = data => {
  return new Promise((resolve, reject) => {
    tableMessages.bulkAdd(data).then((id) => {
      console.log('本地储存成功')
      resolve(id)
    }).catch(err => {
      console.log('本地储存失败')
      reject(err)
    })
  })
}

/**
 * 更新一条数据到本地
 * @param {*} id 消息ID
 * @param {*} data 消息数据
 */
export const updateMessageToDB = (id, data) => {
  return new Promise((resolve, reject) => {
    tableMessages.where('id').equals(id).modify(data).then(() => {
      resolve(id)
    }).catch(err => {
      reject(err)
    })
  })
}

/**
 * 清除指定会话ID的聊天记录
 * @param {*} chatId 
 * @param {Array} excludeChatTypes 需要排除的消息类型，比如自动总结的消息不删除
 * @returns 
 */
export const clearMessageToDB = (chatId, excludeChatTypes = []) => {
  return new Promise((resolve, reject) => {
    tableMessages.where('chat_id').equals(chatId).filter(message => {
      // 排除指定消息类型不删除
      return !excludeChatTypes.includes(message.true_chat_type)
    }).delete().then((deleteCount) => {
      resolve(deleteCount)
    }).catch(err => {
      reject(err)
    })
  })
}

/**
 * 清除message表里的所有数据
 * @returns 
 */
export const clearAllMessageToDB = () => {
  return new Promise((resolve, reject) => {
    tableMessages.clear().then((deleteCount) => {
      resolve(deleteCount)
    }).catch(err => {
      reject(err)
    })
  })
}