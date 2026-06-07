import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'

export const useFileStore = defineStore('file', () => {
  const fileListNextToken = ref('')
  const fileList = reactive([])
  const fileListIsEnd = ref(false) // 列表是否已到底
  const fileListScrollY = ref(0) // 列表滚动的位置
  // 文件列表更多propmpt弹窗显示状态，因为按钮click加了stop，导致事件无法向上传递，v-click-outside无法触发，点击多个列表的more按钮会出现多个弹窗
  // file-item组件通过监听该变量值的变化关闭当前弹窗
  const fileListMoreToolsIndex = ref(0)
  return {
    fileListNextToken,
    fileList,
    fileListIsEnd,
    fileListScrollY,
    fileListMoreToolsIndex,
  }
})