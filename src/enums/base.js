/**
 * 错误码
 */
export const errorCodeEnums = {
  chat_num_exceed: 7004, // 超出会话限制
  file_num_exceed: 7006, // 超出文件解析限制
  file_size_exceed: 5007, // 文件超出上传限制
  file_page_exceed: 7005, // 文件页数超出限制
  file_analyze_expired: 7026, // 超过14天没有打开过文档
  file_recycled: 5004, // 文件已被回收
  file_not_exists: 5005, // 文件或目录不存在
  ai_error: 7002, // ai 本身报错
  file_is_empty: 7021, // 文件为空
  ai_no_like_content: 7023, // 文件中没有找到相似内容
  ai_page_no_content: 7025, // 文件按页对话当页没有内容
  long_time_no_ask: 7026 // 长时间未对话(超过两个星期)
}

/**
 * plan超限的类型
 */
export const planExceedTypeEnums = {
  chat_num: 'chat_num',
  file_num: 'file_num',
  file_size: 'file_size',
  file_page: 'file_page'
}

/**
 * 多语言文案
 */
export const formatTextEnums = {
  file_page_summary: 'Summarize page %d',
  file_page_translate: 'Translate page %d',
  file_summary: 'Summarize page %d-%d',
  file_translate: 'Translate page %d-%d'
}

/**
 * 支持的语种(国内)
 */
export const languageCnOptionsEnums = {
  en: 'English-small',
  'zh-cn': 'Chinese-small',
}

/**
 * 支持的语种(海外)
 */
export const languageComOptionsEnums = {
  en: 'English',
  'zh-cn': 'Chinese Simplified',
  'zh-tw': 'Chinese Traditional',
  nl: 'Dutch',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  ja: 'Japanese',
  ko: 'Korean',
  ru: 'Russian',
  es: 'Spanish',
  pt: 'Portuguese',
  'pt-br': 'Portuguese (Brazilian)',
  'ar-sa': 'Arabic (Saudi Arabia)',
  be: 'Belarusian',
  hr: 'Croatian',
  cs: 'Czech',
  da: 'Danish',
  fi: 'Finnish',
  he: 'Hebrew',
  no: 'Norwegian',
  pl: 'Polish',
  sv: 'Swedish',
  th: 'Thai',
  tr: 'Turkish',
  uk: 'Ukrainian',
  vi: 'Vietnamese',
}