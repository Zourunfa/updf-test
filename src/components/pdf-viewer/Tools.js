import { copyText, getOSName } from "@/libs/tools"
import screenfull from "screenfull"
import $store from './store'
import i18n from '@/locale'
// import gtagTools from "@/libs/gtag-tools"
import { ElMessage } from "element-plus"
const { t } = i18n.global

export default {
  isInit: false,
  UI: null,
  Core: null,
  DocumentViewer: null,
  Document: null,
  iframeWindow: null,
  init (instance) {
    this.DocumentViewer = instance.Core.documentViewer
    this.Document = instance.Core.documentViewer.getDocument()
    this.UI = instance.UI
    this.Core = instance.Core
    this.isInit = true
    this.iframeWindow = instance.UI.iframeWindow
    // Ctrl+c复制时检测权限
    this.iframeWindow.document.getElementById('copy-textarea').oncopy = e => {
      if (this.DocumentViewer.getSelectedText()) {
        this.copySelectedText()
      }
    }
    // pdfjs默认页数过大时自动使用page by page方式一页一页浏览，这句可强制使用滚动浏览，但是大文件会有性能问题
    // this.setViewType('Continuous')
  },
  /**
   * 检测操作权限
   * @param {*} actionName downloadAble,copyAble,printAble
   * @returns 
   */
  checkPermission (actionName) {
    return true
  },
  /**
   * 获取文件名
   * @returns 
   */
  getFilename () {
    return $store.fileName
  },
  /**
   * 获取文件大小,舍去小数位数后的
   * @params {String} unit 返回单位: b,k,m,g
   * @returns
   */
  getFileSize (unit = 'b') {
    let fileSize = $store.fileSize
    switch (unit) {
      case 'k':
        fileSize = parseInt(fileSize / 1024)
        break
      case 'm':
        fileSize = parseInt(fileSize / 1024 / 1024)
        break
      case 'g':
        fileSize = parseInt(fileSize / 1024 / 1024 / 1024)
        break
    }
    return fileSize
  },
  /**
   * 获取文件地址
   * @returns 
   */
  getFileurl () {
    return $store.fileUrl
  },
  setViewType (type) { // 设置浏览方式，连续滚动:Continuous、Page by Page:Single
    const displayModeManager = this.Core.documentViewer.getDisplayModeManager()
    const currentDisplayMode = displayModeManager.getDisplayMode()
    currentDisplayMode.mode = type
    displayModeManager.setDisplayMode(currentDisplayMode)
  },
  // 显示选择语言弹窗
  taggleLanguageModal () {
    this.UI.toggleElementVisibility('languageModal')
  },
  // 设置语言：可通过 this.UI.getAvailableLanguages() 查看可用语言
  setLanguage (languate) {
    this.UI.setLanguage(languate)
  },
  // 切换全屏
  taggleFullScreen () {
    const element = document.getElementById('full-screen-container')
    if (!screenfull.isFullscreen) {
      $store.state.app.isFullScreen = true
      // 全屏时以单页高度自适应为准
      this.setFitMode('fitPage')
      screenfull.request(element)
    } else {
      $store.state.app.isFullScreen = false
      screenfull.exit()
    }
    // 检测esc退出全屏时更新按钮文字
    if (window.fullScreenExitListener == null) {
      window.fullScreenExitListener = true
      window.addEventListener('resize', () => {
        if (!screenfull.isFullscreen) {
          $store.state.app.isFullScreen = false
        }
      })
    }
  },
  // 用updf打开
  openWithUpdf () {
    const schemeName = getOSName() === 'WIN' ? 'winupdf' : 'updf'
    const url = schemeName + '://openShareFile?url=' + this.getFileurl() + '&fileName=' + this.getFilename()
    // gtagTools.openWithUpdf()
  },
  // 左侧缩略图面板显示隐藏
  toggleThumbnailPanel () {
    this.UI.toggleElementVisibility('leftPanel')
    const isOpen = this.UI.isElementOpen('leftPanel')
    // gtagTools.clickThumbnail(isOpen)
  },
  // 右侧搜索面板显示隐藏
  toggleSearchPanel () {
    this.UI.toggleElementVisibility('searchPanel')
    this.UI.overrideSearchExecution((searchVal, options) => {
      const caseSensitive = this.iframeWindow.document.getElementById('case-sensitive-option').checked
      const wholeWord = this.iframeWindow.document.getElementById('whole-word-option').checked
      options.wholeWord = wholeWord
      options.caseSensitive = caseSensitive
      window.searchStartTime = new Date().getTime()
      this.UI.searchTextFull(searchVal, options)
    })
  },
  // 弹出打印窗口
  print () {
    if (this.checkPermission('printAble')) {
      this.UI.setPrintQuality(2)
      // this.UI.printInBackground({
      //   onProgress: (pageNumber, htmlElement) => {
      //     console.log(pageNumber, htmlElement)
      //   }
      // })
      // 禁用Current View选项
      this.iframeWindow.document.getElementById('current-view').parentNode.parentNode.style.display = 'none'
      // 禁用添加水印功能
      this.UI.disableElements(['applyWatermark'])
      this.UI.print()
      // 点击打印按钮时事件
      if (!window.printListener) {
        window.printListener = true
        const $printModal = this.iframeWindow.document.querySelector('.PrintModal')
        $printModal.querySelector('button').onclick = () => {
          const totalResult = $printModal.querySelector('.total').innerText.match(/[0-9]{1,}/)
          // gtagTools.printFile(parseInt(totalResult ? totalResult[0] : 0))
        }
      }
    }
  },
  // 下载文件
  download () {
    if (this.checkPermission('downloadAble')) {
      this.UI.downloadPdf({
        filename: this.getFilename()
      })
      // gtagTools.downloadFile(this.getFileSize('m'), this.getPageCount())
    }
  },
  /**
   * 设置最大缩放比例(这个方法针对的是自带UI里操作按钮的放大比例，真正控制放大比例是在初始化时重写zoomTo和zoomToMouse方法)
   * @param {*} zoomFactor 
   */
  setMaxZoomLevel (zoomFactor) {
    this.UI.setMaxZoomLevel(zoomFactor)
  },
  /**
   * 获取当前缩放比例
   * @returns {Float}
   */
  getZoom () {
    return this.DocumentViewer.getZoomLevel()
  },
  // 放大
  zoomIn () {
    const currentZoomFactor = this.DocumentViewer.getZoomLevel() + 0.075
    if (currentZoomFactor >= 6400) return false
    this.DocumentViewer.customZoomTo(currentZoomFactor)
  },
  // 缩小
  zoomOut () {
    const currentZoomFactor = this.DocumentViewer.getZoomLevel() - 0.075
    if (currentZoomFactor <= 0) return false
    this.DocumentViewer.customZoomTo(currentZoomFactor)
  },
  /**
   * 缩放到指定大小，0.75 = 75%
   * @param {Float} zoomFactor 缩放系数
   */
  zoomTo (zoomFactor) {
    this.DocumentViewer.customZoomTo(zoomFactor)
  },
  /**
   * 设置缩放方式
   * @param {String} fideMode fitWidth | fitPage
   */
  setFitMode (fideMode) {
    if (fideMode === 'fitWidth') {
      this.DocumentViewer.setFitMode(this.DocumentViewer.FitMode.FitWidth)
    } else if (fideMode === 'fitPage') {
      this.DocumentViewer.setFitMode(this.DocumentViewer.FitMode.FitPage)
    }
  },
  /**
   * 获取总页数
   * @returns Number
   */
  getPageCount () {
    return this.DocumentViewer.getPageCount()
  },
  /**
   * 获取当前页
   * @returns Number
   */
  getCurrentPage () {
    return this.DocumentViewer.getCurrentPage()
  },
  /**
   * 跳转到指定页面
   * @param {String | Number} page 跳转类型(prev|next|first|last)或指定页面
   * @returns 
   */
  setCurrentPage (page) {
    const totalPageCount = this.getPageCount()
    const currentPage = this.getCurrentPage()
    let toPage = 1
    if (page === 'prev') {
      if (currentPage === 1) return
      toPage = currentPage - 1
    } else if (page === 'next') {
      if (currentPage >= totalPageCount) return
      toPage = currentPage + 1
    } else if (page === 'first') {
      toPage = 1
    } else if (page === 'last') {
      toPage = totalPageCount
    } else {
      toPage = page
    }
    this.DocumentViewer.setCurrentPage(toPage)
  },
  // 复制已选择的文字
  copySelectedText () {
    // 要先把默认的复制行为复制的数据置空
    copyText(' ')
    if (this.checkPermission('copyAble')) {
      const selectedText = this.DocumentViewer.getSelectedText()
      copyText(selectedText)
      ElMessage.success(t('Copied'))
    }
  }
}