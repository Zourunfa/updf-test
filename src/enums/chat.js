export const chatTypeEnums = { // 对话类型
  randomTalk: 'random_talk', // 自由对话
  translate: 'translate', // 翻译
  summary: 'summary', // 总结
  explain: 'explain', // 解释
  fileTalk: 'file_talk', // 文件对话
  filePageSummary: 'file_page_summary', // 按页总结
  filePageTranslate: 'file_page_translate', // 按页翻译
  fileSummary: 'file_summary', // 多页总结
  fileTranslate: 'file_translate', // 多页翻译
  autoSummary: 'auto_summary', // 自动总结
  fileAnalyzeExpired: 'file_analyze_expired', // 需要重新解析
}

export const messageTypeEnums = { // 消息类型：由谁发送的
  assistant: 'assistant',
  user: 'user',
}

export const messageLikedEnums = { // 消息点赞状态
  default: 0, // 未点赞或踩
  like: 1, // 点赞
  unlike: 2 // 踩
}

export const fileAnalysisStatusEnums = { // 文件解析状态
  no: 0, // 未解析
  doing: 1, // 解析中
  down: 2, // 已完成
}

export const chatTalkStatusEnums = { // 回答状态
  noAsk: 0, // 未提问
  waiting: 1, // 等待中(还未返回结果)
  talking: 2, // 回答中
}