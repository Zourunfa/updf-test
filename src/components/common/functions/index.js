import Loading from './loading/index'

let List = {
  $Loading: Loading,
}
/**
 * 函数式组件使用方式：
 * 
 * vue文件中：
 * const { $Loading } = getCurrentInstance().proxy
 * $Loading({ message: '加载中 50%' }).show()
 * $Loading().hide()
 * 
 * js 文件中:
 * import { funcComponents } from '@/components/functions'
 * funcComponents.$Loading({ message: '加载中 50%' })
 */
export default function (app) {
  Object.keys(List).forEach(key => {
    app.config.globalProperties[key] = List[key]
  })
}

export const funcComponents = List
