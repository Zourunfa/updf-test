import Http from '@/libs/http/request'
/**
 * 放入回收站
 * @param {Object} data 
 * @returns 
 */
export const driveRecycle = data => {
  return Http.request({
    url: '/v1/drive/recycle',
    data,
    method: 'post'
  })
}
