import Dexie from 'dexie'

export const chatAiDB = new Dexie('chat')
// 对话列表数据库
chatAiDB.version(3).stores({
  messages: '++_id, id, uid, file_id, chat_id, single_chat_id, size, company_id, chat_type, true_chat_type, message_type, content, liked, target_lang, page, end_page, actual_end_page',
  files: '++_id, id, uid, size, node_path, show_name, total_page, updated_at, expiration, chat_type, target_lang',
})

// 对话表
export const tableMessages = chatAiDB.table('messages')

// 已打开的文件表
export const tableFiles = chatAiDB.table('files')
