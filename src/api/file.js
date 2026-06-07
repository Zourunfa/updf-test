import Http from '@/libs/http/request'
/**
 * 上传文件前获取上传密钥信息
 * @param {Object} data 
 * @returns 
 */
export const fileUpload = data => {
  return Http.request({
    url: '/v1/drive/file/upload',
    data,
    showError: false,
    method: 'post'
  })
}

/**
 * 上传到阿里云后
 * @param {Object} data 
 * @returns 
 */
export const fileUploadDone = data => {
  return Http.request({
    url: '/v1/drive/file/upload-done',
    data,
    method: 'post'
  })
}

/**
 * 文件列表接口
 * @typedef {Object} params
 * @property {Number} dir_type 目录类型，1我的云同步，2我的云空间，-1回收站
 * @property {Number} next_token next_token 不为空，表示还有下一页，继续加载时需要将其透传给后端
 * @property {Number} dir_id 目录id，获取目录内容的时候，需要传此id，根目录时传0
 * @property {Number} stared 收否收藏，传1表示筛选已收藏的文件， 非1表示不做筛选
 * @property {Number} limit 每页的个数，最大100，默认100， -1表示取全部,默认-1
 * @property {String} order_by 排序规则，目前支持show_name,size,created_at, updated_at
 * @property {String} order desc 降序，asc升序
 * @returns 
 */
export const getFileList = params => {
  return Http.request({
    url: '/v1/drive/list',
    params,
    method: 'get'
  })
}

/**
 * 文件列表搜索
 * @typeof {*} data 
 * @property {String} keyword 关键词
 * @property {Boolean} with_content 是否包含内容搜索
 * @property {Number} page 页数
 * @property {Number} size 每页数量
 * @returns
 */
export const searchFileList = data => {
  return Http.request({
    url: '/v1/drive/list',
    data,
    method: 'post'
  })
}

/**
 * 获取文件访问链接
 * @param {String} fileId 
 * @returns 
 */
export const getFileUrl = fileId => {
  return Http.request({
    url: `/v1/drive/file/${fileId}`,
    method: 'get'
  })
}

/**
 * 获取文件信息
 * @param {*} fileId 
 * @returns 
 */
export const getFileInfo = fileId => {
  return Http.request({
    url: `/v1/drive/file/info/${fileId}`,
    method: 'get'
  })
}
