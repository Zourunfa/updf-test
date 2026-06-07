<template>
  <div class="full-web-viewer" id="full-screen-container">
    <div class="web-viewer-container" v-if="!hasError">
      <div class="pdf-webviewer-container">
        <div ref="refWebViewer" class="pdf-webviewer"></div>
        <div class="page-view-container" v-show="!hasModeShow">
          <ToolBar v-if="fileIsLoaded" />
          <ContextMenu v-if="fileIsLoaded" :pageContainerMarginLeft="pageContainerMarginLeft" />
        </div>
      </div>
    </div>
    <div class="error-container" v-else>
      <img src="./assets/error.png" alt="">
      <p>{{ errorMsg }}</p>
    </div>
  </div>
</template>

<script setup>
/* eslint-disable */
import PdfWebViewer from '@pdftron/pdfjs-express-viewer'
import store from './store'
import Tools from './Tools'
import ToolBar from './tool-bar.vue'
import ContextMenu from './context-menu.vue'
import { getCurrentInstance, onMounted, ref, watch } from 'vue'
import { downloadToBlobUrl } from '@/services/oss-service'
import { appStore } from '@/stores'
import { onUnmounted } from 'vue'

const { $t, $Loading } = getCurrentInstance().proxy

const props = defineProps({
  fileId: 0, // 文件ID
  fileSize: 0, // 文件大小
  fileName: '', // 文件名称
  fileUrl: '',
  blobUrl: '', // blob链接，如果有的话就不用下载了
  hasError: false,
  errorMsg: {
    type: Boolean,
    default: false
  }
})

const hasError = ref(props.hasError)
const errorMsg = ref(props.errorMsg)

const refWebViewer = ref(null)
const emits = defineEmits(['on-loaded', 'on-error', 'on-progress', 'on-success', 'on-page-number-updated'])
// 是否有弹窗显示
const hasModeShow = ref(false)
// 中间内容区域的marginLeft和marginRight
// 中间区域用于定位自定义UI的位置
const pageContainerMarginLeft = ref(0)
const pageContainerMarginRight = ref(0)
// 文件是否加载完成
const fileIsLoaded = ref(false)

let $iframeWindow = null

watch(() => props.hasError, () => {
  hasError.value = props.hasError
  errorMsg.value = props.errorMsg
})

const initWebViewer = (blobUrl) => {
  const path = import.meta.env.BASE_URL + 'lib'
  PdfWebViewer({
    path,
    initialDoc: blobUrl,
    licenseKey: appStore.isCN ? import.meta.env.VITE_WEBVIEWER_LICENSEKEY_CN : import.meta.env.VITE_WEBVIEWER_LICENSEKEY_EN,
    disabledElements: ['header', 'toolsHeader', 'pageNavOverlay', 'leftPanelTabs', 'contextMenuPopup', 'textPopup', 'thumbnailsSizeSlider', 'loadingModal', 'progressModal'],
    css: '/lib/custom/style.css',
    highContrastMode: true,
    accessibleMode: true,
    useDownloader: true,
    // password: '123456'
  }, refWebViewer.value).then(instance => {
    const { UI, Core } = instance
    // 设置语言
    const language = 'en'
    // UI.setLanguage(language)
    // 文件加载完成
    Core.documentViewer.addEventListener('documentLoaded', () => {
      $Loading().hide()
    })

    Core.documentViewer.addEventListener('finishedRendering', () => {
      // 重写放大缩小方法，控制最大放大倍数
      const maxZoomLevel = 64
      instance.Core.documentViewer.customZoomTo = (zoom) => {
        const currentZoom = Tools.getZoom()
        if (currentZoom < maxZoomLevel && zoom >= maxZoomLevel) {
          instance.Core.documentViewer.zoomTo(maxZoomLevel)
        } else if (zoom < currentZoom || (currentZoom < maxZoomLevel && zoom < maxZoomLevel)) {
          instance.Core.documentViewer.zoomTo(zoom)
        }
      }
      instance.Core.documentViewer.customZoomToMouse = (zoom, clientX, clientY) => {
        const currentZoom = Tools.getZoom()
        if (currentZoom < maxZoomLevel && zoom >= maxZoomLevel) {
          instance.Core.documentViewer.zoomToMouse(maxZoomLevel, clientX, clientY)
        } else if (zoom < currentZoom || (currentZoom < maxZoomLevel && zoom < maxZoomLevel)) {
          instance.Core.documentViewer.zoomToMouse(zoom, clientX, clientY)
        }
      }
      Tools.init(instance)
      // 通知父组件，初始化工具类
      emits('on-loaded', {
        totalPage: Tools.getPageCount(),
        fileId: props.fileId
      })
      fileIsLoaded.value = true
      $iframeWindow = instance.UI.iframeWindow
    })

    // 设置搜索结果高亮样色
    Core.documentViewer.setSearchHighlightColors({
      searchResult: 'rgba(255,234,41,.5)',
      activeSearchResult: 'rgba(245,221,2,.7)'
    })
    // 设置选中文字高亮颜色
    Core.documentViewer.setTextHighlightColor('rgba(15, 144, 255, 0.3)')
    // 搜索状态变化时，inProgress = false 为搜索结束
    let searchResultLen = 0, searchTime = 0
    Core.documentViewer.addEventListener('searchInProgress', (inProgress) => {
      if (!inProgress && searchResultLen > 0) {
        setTimeout(() => { // 延迟是为了防止获取到的搜索结果数量不是最终的数量
          // gtagTools.searchFile(searchResultLen, Tools.getFileSize('m'), Tools.getPageCount(), searchTime)
        }, 300)
      }
    })
    // 搜索结果有变化时
    Core.documentViewer.addEventListener('searchResultsChanged', results => {
      searchResultLen = results.length
    })
    // 监听页面切换时
    Core.documentViewer.addEventListener('pageNumberUpdated', (pageNumber) => {
      emits('on-page-number-updated', { currentPage: pageNumber, fileId: props.fileId })
    })
    // 元素显示隐藏时
    UI.addEventListener('visibilityChanged', (res) => {
      // 有弹窗时隐藏自定义工具栏
      if (/Modal/i.test(res.detail.element) && fileIsLoaded.value) {
        hasModeShow.value = res.detail.isVisible
      }
      // 左侧缩略图和右侧搜索框开启和隐藏时更新中间区域margin
      if (res.detail.element === 'leftPanel') {
        if (!res.detail.isVisible) {
          pageContainerMarginLeft.value = 0
        } else {
          pageContainerMarginLeft.value = $iframeWindow.document.querySelector('.LeftPanel').clientWidth
        }
      }
      if (res.detail.element === 'searchPanel') {
        if (!res.detail.isVisible) {
          pageContainerMarginRight.value = 0
        } else {
          pageContainerMarginRight.value = $iframeWindow.document.querySelector('.SearchPanel').parentElement.clientWidth
        }
      }
      if (res.detail.element === 'passwordModal') {
        // 通知父组件，初始化工具类
        emits('on-loaded', {
          totalPage: 0,
          fileId: props.fileId
        })
        // 密码框弹出时停止loading
        $Loading().hide()
      }
    })
    // 左右元素改变大小时更新中间区域margin
    UI.addEventListener('panelResized', (res) => {
      if (res.detail.element === 'leftPanelResizeBar') {
        pageContainerMarginLeft.value = res.detail.width
      }
      if (res.detail.element === 'searchPanelResizeBar') {
        pageContainerMarginRight.value = res.detail.width
      }
    })
  })
}

/**
 * 监听父窗口发来的消息
 * @param {*} event 
 */
const handleListenParentMessage = (event) => {
  const data = event.data
  const action = data?.action
  const params = data?.params
  if (action === 'setCurrentPage') {
    Tools.setCurrentPage(params.page)
  }
}

onMounted(() => {
  store.fileName = props.fileName
  store.fileSize = props.fileSize
  store.fileUrl = props.fileUrl
  if (props.blobUrl) {
    initWebViewer(props.blobUrl)
  } else {
    downloadToBlobUrl(props.fileUrl, {
      onProgress: loaded => {
        let progress = parseInt((loaded / props.fileSize) * 100)
        progress = progress > 100 ? 100 : progress
        $Loading().show(`${$t('Downloading…')} ${progress}%`)
        emits('on-progress', progress)
      },
      onSuccess: blobUrl => {
        console.log(blobUrl)
        $Loading().show($t('Loading...'))
        initWebViewer(blobUrl)
        emits('on-downloaded', blobUrl)
      }
    })
  }
  window.addEventListener('message', handleListenParentMessage)
})
onUnmounted(() => {
  window.removeEventListener('message', handleListenParentMessage)
})
</script>
<style lang="scss" scoped>
// 移动端最大尺寸
$mobile-width: 600px;
.full-web-viewer {
  height: 100%;
  display: flex;
  flex-direction: column;
  .web-viewer-container {
    flex: 1;
    .pdf-webviewer-container {
      height: 100%;
      position: relative;
      .pdf-webviewer {
        height: 100%;
        :deep iframe {
          border: none;
        }
      }
      .page-view-container {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        display: flex;
        justify-content: center;
        transition: all .4s;
      }
    }
  }
  .error-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    img {
      width: 190px;
    }
    p {
      color: #353535;
      font-size: 14px;
      margin-top: 15px;
    }
  }
}
@media screen and (max-width: $mobile-width) {
  .full-web-viewer {
    .pdf-webviewer-container {
      .page-view-container {
        min-width: 100%;
        margin-left: 0!important;
      }
    }
  }
}
</style>