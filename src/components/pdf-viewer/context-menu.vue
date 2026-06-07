<template>
  <div class="context-menu small-border" v-show="contextmenuShow" :style="{ transform: `translate(${left}px, ${top}px)` }">
    <a href="javascript:void(0)" class="menu-item" :class="{ disabled: selectedText.length === 0 }" @click="handleCopySelectedText">{{ $t('Copy') }}</a>
    <el-divider class="divider" />
    <a href="javascript:void(0)" class="menu-item" @click="handleToolsEvent('download')">{{ $t('Download') }}</a>
    <a href="javascript:void(0)" class="menu-item" @click="handleToolsEvent('print')">{{ $t('Print') }}</a>
    <!-- <a href="javascript:void(0)" class="menu-item" @click="handleToolsEvent('taggleFullScreen')">{{ $store.isFullScreen ? $t('Exit full screen') : $t('Full screen') }}</a> -->
  </div>
</template>

<script setup>
import Tools from './Tools'
import { ElMessage } from 'element-plus';
import { getCurrentInstance, ref } from 'vue'
import $store from './store.js'

const props = defineProps({
  instance: Object,
  Tools: Object,
  pageContainerMarginLeft: Number
})
const { $t } = getCurrentInstance().proxy
const contextmenuShow = ref(false)
const selectedText = ref('')
// 右键菜单相对于中间自定义区域的位置
const left = ref(0)
const top = ref(0)

// 显示右键菜单
const showContextMenu = (event) => {
  left.value = event.clientX - props.pageContainerMarginLeft
  top.value = event.clientY
  contextmenuShow.value = true
}
// 隐藏右键菜单
const hideContextMenu = () => {
  contextmenuShow.value = false
}

// 执行Tools中的方法
const handleToolsEvent = eventName => {
  hideContextMenu()
  if (!Tools.isInit) {
    ElMessage.info($t('The file is loading.'))
    return false
  }
  Tools[eventName]()
}

const $documentViewerElement = Tools.DocumentViewer.getScrollViewElement()
// 禁用右键，使用自定义右键菜单
$documentViewerElement.oncontextmenu = function (e) {
  showContextMenu(e)
  return false
}
// 选择文字时
Tools.Core.documentViewer.addEventListener('textSelected', (quads, text, pageNumber) => {
  selectedText.value = text
})
// 左键时隐藏右键菜单
$documentViewerElement.onmousedown = function (e) {
  hideContextMenu()
}

// 复制已选择的文字
const handleCopySelectedText = () => {
  if (selectedText.value.length && Tools.checkPermission('copyAble')) {
    Tools.copySelectedText()
    hideContextMenu()
  }
}
</script>


<style lang="scss" scoped>
.context-menu {
  width: 120px;
  padding: 8px;
  background: #F7F7F7;
  border-radius: 8px;
  box-shadow: 0px 7px 28px rgba(0, 0, 0, 0.1);
  position: absolute;
  left: 0;
  top: 0;
  .divider {
    margin: 5px 0;
    border-top: 0.5px solid #DADADA;
  }
  a {
    display: block;
    height: 24px;
    line-height: 24px;
    box-sizing: border-box;
    text-decoration: none;
    padding: 0 8px;
    font-size: 12px;
    border-radius: 6px;
    color: #000;
    transition: all .5s;
    &:hover, &:active {
      background-color: var(--color-purple);
      color: #fff;
    }
    &.disabled {
      color: #B8B8B8;
      &:hover, &.active {
        background: none;
        cursor: default;
      }
    }
  }
}
</style>
