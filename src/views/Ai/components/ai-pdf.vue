<template>
  <section class="container" :class="{ resizing }" ref="refContainer" :style="{ width: containerWidth }">
    <header class="header">
      <el-tooltip :content="$t('Home')" placement="top" effect="dark">
        <router-link to="/" class="icon-home hover-translate"><img src="@/assets/images/icon/icon-home-32.svg" v-svg-inline /></router-link>
      </el-tooltip>
      <Scroll ref="refFileNames" class="file-names-container" :x="true">
        <ul class="file-names">
          <li :title="item.show_name" v-for="(item, index) in chatStore.chatFiles" :class="{ current: chatStore.chatFileId === item.id }" :key="item.id" @click="handleChangeFile(item.id)">
            <span class="file-name">{{ item.show_name }}</span>
            <img class="icon-close" src="@/assets/images/icon/icon-close-18.svg" @click.stop="handleCloseFile(item.id)" />
          </li>
        </ul>
      </Scroll>
      <div class="add-new-file">
        <el-tooltip :content="$t('Upload File')" placement="top" effect="dark">
          <button @click="addNewViewVisibility = !addNewViewVisibility" class="icon-add add-file hover-translate" :class="{ focused: addNewViewVisibility }"><img src="@/assets/images/icon/icon-add-32.svg" v-svg-inline /></button>
        </el-tooltip>
        <Prompt class="file-list-prompt" :close-btn="false" position="bottom" v-model="addNewViewVisibility" :click-outside-hidden="true" :cache="true">
          <FileList :show-header="false" :show-footer="true" :auto-open-when-upload="true"></FileList>
        </Prompt>
      </div>
      <buttom class="mobile-close" @click="emits('on-close-mobile-nav')"><img class="mobile-close-icon" src="@/assets/images/icon/icon-close-prompt-24.svg" /></buttom>
    </header>
    <div class="file-conatiner" v-loading="iframeLoading">
      <iframe
        class="pdf-viewer"
        :id="`pdf-viewer-file-${item.id}`"
        :class="{ active: chatStore.chatFileId === item.id }"
        v-for="(item, index) in chatStore.openedChatFiles"
        :key="item?.id"
        @load="iframeLoading = false"
        :src="`/iframe/pdf-viewer?fileId=${item.id}&fileUrl=${encodeURIComponent(item.url)}&fileSize=${item.size}&fileName=${item.show_name}&language=${appStore.language}&isCN=${appStore.isCN}`"
      />
    </div>
    <div class="resize-able-container" @mousedown="handleResizeStart"></div>
  </section>
</template>
<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'
import Scroll from '@/components/common/scroll.vue'
import Prompt from '@/components/common/prompt.vue'
import FileList from '@/components/files/file-list.vue'
import { appStore, chatStore } from '@/stores'
import { delFileToDB, getFileModleData, getFilesInDB } from '@/db/modles/files'
import { useRoute, useRouter } from 'vue-router'
import { chatTypeEnums } from '@/enums/chat'
import { getFileInfo, getFileUrl } from '@/api/file'
import { addChatFile } from '@/services/chat-service'
import { findLast } from 'lodash'
import { onUnmounted } from 'vue'
import { errorCodeEnums } from '@/enums/base'
import { getCurrentInstance } from 'vue'
const $route = useRoute()
const $router = useRouter()
const { $t, $bus } = getCurrentInstance().proxy

const emits = defineEmits(['on-close-mobile-nav'])

const containerWidth = ref(chatStore.chatViewerWidth ? chatStore.chatViewerWidth : '33%')
const refContainer = ref(null)
const addNewViewVisibility = ref(false)
const refFileNames = ref(null)
const iframeLoading = ref(true)
let clickFileName = false
/**
 * 切换文件
 */
const handleChangeFile = fileId => {
  clickFileName = true
  chatStore.chatFileId = fileId
  $router.replace({
    name: 'AiPdf',
    params: {
      id: fileId
    }
  })
}

/**
 * 关闭已打开的文件
 */
const handleCloseFile = fileId => {
  delFileToDB(fileId)
  const chatFileIndex = chatStore.chatFiles.findIndex(file => file.id === fileId)
  // 如果关闭的是当前打开的文件，则需要自动打开当前文件之后的文件，如果当前已经是最后一个，则打开当前文件之前的文件
  if (chatStore.chatFileId === fileId) {
    const autoOpenFile = chatStore.chatFiles[chatFileIndex + 1] || chatStore.chatFiles[chatFileIndex - 1] || null
    if (autoOpenFile) {
      handleChangeFile(autoOpenFile.id)
    } else {
      $router.push({ name: 'AiHome' })
    }
  }
  chatStore.chatFiles.splice(chatFileIndex, 1)
  // 如果是已经打开的，从列表中删除
  const openedFileIndex = chatStore.openedChatFiles.findIndex(file => file.id === fileId)
  if (openedFileIndex >= 0) {
    chatStore.openedChatFiles.splice(openedFileIndex, 1)
  }
  nextTick(() => {
    // 全部都关闭完毕则回到首页
    if (!chatStore.openedChatFiles.length) {
      $router.push({ name: 'AiHome' })
    }
  })
}

/**
 * 下载并加载预览pdf文件
 * 设置文件基本信息
 */
const handleOpenFile = async fileId => {
  const chatFile = findLast(chatStore.chatFiles, (file) => file.id === fileId) || {}
  const openedChatFile = findLast(chatStore.openedChatFiles, (file) => file.id === fileId)
  chatStore.chatFileId = fileId
  chatStore.chatId = chatFile?.chat_id || 0
  chatStore.chatType = chatFile?.chat_type || chatTypeEnums.fileTalk
  chatStore.chatFile = chatFile || {}
  const now = new Date().getTime()
  // 如果文件缓存中不存在或者已过期，则重新获取文件信息
  if (!openedChatFile || !openedChatFile?.url || openedChatFile?.expiration < now) {
    iframeLoading.value = true
    try {
      const { data: fileInfo } = await getFileInfo(fileId)
      const { data: fileUrlInfo } = await getFileUrl(fileId)
      fileInfo.file.url = fileUrlInfo?.url
      // 计算文件过期时间
      fileInfo.file.expiration = now + (fileUrlInfo?.expiration - fileUrlInfo?.now) * 1000
      fileInfo.file.chat_type = openedChatFile?.chat_type
      fileInfo.file.target_lang = openedChatFile?.target_lang
      fileInfo.file.current_page = openedChatFile?.current_page
      const chatFile = getFileModleData(fileInfo.file)
      addChatFile(chatFile)
      chatStore.openedChatFiles.push(chatFile)
      chatStore.chatFile = chatFile
    } catch (e) {
      // 文件不存在或已被回收则跳转到首页
      if ([errorCodeEnums.file_recycled, errorCodeEnums.file_not_exists].includes(e?.code)) {
        chatStore.chatFileId = 0
        chatStore.chatType = chatTypeEnums.randomTalk
        $router.push({ name: 'AiHome' })
      }
    }
  }
}

/**
 * 刷新已打开的文件列表
 */
const handleRefreshChatFiles = async () => {
  chatStore.chatFiles.splice(0, chatStore.chatFiles.length)
  const cacheFileList = await getFilesInDB()
  cacheFileList.forEach(file => {
    file.current_page = 1
  })
  if (cacheFileList.length) chatStore.chatFiles.push(...cacheFileList)
}

/**
 * 文件变化时名称部分自动滚动到对应文件名所在位置
 * @param {*} fileId 
 */
const handleScrollToFileName = fileId => {
  const index = chatStore.chatFiles.findIndex(file => file.id === fileId)
  const li = document.querySelector('.file-names-container li')
  const everyLiWidth = li?.clientWidth || 0
  const scrollY = index * everyLiWidth
  refFileNames.value?.scrollTo(scrollY, 0)
}

/**
 * 监听pdfiframe发来的消息
 * @param {*} event 
 */
const handleListenIframeMessage = (event) => {
  const data = event.data
  const action = data?.action
  const params = data?.params
  let fileId = 0, currentPage = 0, totalPage = 0
  if (action === 'pageNumberUpdated') { // 文档所在页数改变时
    fileId = params?.fileId
    currentPage = params?.currentPage
  } else if (action === 'iframeLoaded') { // iframe加载完成时
    iframeLoading.value = false
  } else if (action === 'fileLoaded') { // 文档加载完成时
    fileId = params?.fileId
    totalPage = params?.totalPage
  }
  if (fileId !== chatStore.chatFileId) return false
  if (fileId) {
    const index = chatStore.chatFiles.findIndex(file => file.id === fileId)
    if (index >= 0) {
      // 当前页数改变时
      if (currentPage) {
        chatStore.chatFiles[index].current_page = currentPage
        chatStore.chatFile.current_page = currentPage
      }
      // 总页数改变时
      if (totalPage) {
        chatStore.chatFiles[index].total_page = totalPage
        chatStore.chatFile.total_page = totalPage
      }
    }
  }
}

// 文件有变化时，下载文件
watch(() => chatStore.chatFileId, (fileId) => {
  if (fileId) {
    chatStore.chatType = chatTypeEnums.fileTalk
    chatStore.chatFileId = $route.params?.id
    handleOpenFile(fileId)
    // 如果是手动点的文件名切换的，则不自动滚动到对应位置
    if (!clickFileName) {
      handleScrollToFileName(fileId)
      addNewViewVisibility.value = false
    }
    clickFileName = false
  }
}, { immediate: true })

// 改变左侧区域大小
let currentWidth = 0, clientX = 0, resizing = ref(false)
const handleResizeStart = event => {
  resizing.value = true
  currentWidth = refContainer.value.clientWidth
  clientX = event.clientX
  document.addEventListener('mousemove', handleResize)
  document.addEventListener('mouseup', handleResizeEnd)
  document.querySelector('html').classList.add('disabled-select')
}
const handleResize = event => {
  event.stopPropagation()
  if (!resizing.value) return false
  const moveX = event.clientX - clientX
  containerWidth.value = currentWidth + moveX + 'px'
}
const handleResizeEnd = () => {
  resizing.value = false
  document.removeEventListener('mousemove', handleResize)
  document.removeEventListener('mouseup', handleResizeEnd)
  document.querySelector('html').classList.remove('disabled-select')
  chatStore.chatViewerWidth = containerWidth.value
}

/**
 * 跳转到指定页
 * @param {*} data 
 */
const handleGotoPage = data => {
  postMessageToPdfViewer(data.fileId, 'setCurrentPage', data)
}

/**
 * 向pdf预览iframe发送消息，比如控制跳转页数等
 * @param {*} fileId 
 * @param {*} action 
 * @param {*} params 
 */
const postMessageToPdfViewer = (fileId, action, params) => {
  const iframe = document.getElementById(`pdf-viewer-file-${fileId}`)
  if (iframe) {
    iframe.contentWindow.postMessage({ action, params })
  }
}

onMounted(async () => {
  await handleRefreshChatFiles()
  const fileId = $route.params?.id
  chatStore.chatFileId = fileId
  window.addEventListener('message', handleListenIframeMessage)
  $bus.on('on-goto-page', handleGotoPage)
})
onUnmounted(() => {
  window.removeEventListener('message', handleListenIframeMessage)
  $bus.off('on-goto-page', handleGotoPage)
})
</script>

<style scoped lang="scss">
.container {
  display: flex;
  flex-direction: column;
  width: 33%;
  min-width: 20%;
  max-width: 60%;
  position: relative;
  z-index: 1;
  &.resizing {
    &::after {
      content: " ";
      display: block;
      width: 100%;
      height: 100%;
      position: absolute;
      left: 0;
      top: 0;
      z-index: 10;
    }
  }
  .header {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 0.48rem;
    padding: 0 0.08rem;
    box-sizing: border-box;
    width: 100%;
    background: var(--color-section-header-bg);
    border-top-left-radius: inherit;
    border-top-right-radius: inherit;
    .add-new-file {
      position: relative;
      z-index: 2;
      .file-list-prompt {
        height: 4rem;
        width: 4rem;
        max-height: 4.9rem;
        overflow: hidden;
        padding-top: .08rem;
        :deep(.file-list-container) {
          margin: 0;
          height: 100%;
          background-color: #F7F7F7;
        }
      }
    }
    .icon-home, .icon-add {
      display: flex;
      border: none;
      background: none;
      width: 0.32rem;
      height: 0.32rem;
      border-radius: .08rem;
      svg {
        width: inherit;
        height: inherit;
      }
    }
    .icon-add {
      &.focused {
        background: #DADADA;
      }
    }
    .file-names-container {
      flex: 1;
      height: 100%;
      display: flex;
      align-items: center;
      :deep(.scroll-wrap) {
        height: auto;
        .el-scrollbar__bar {
          bottom: 0;
        }
      }
      .file-names {
        display: flex;
        align-items: center;
        margin: 0 0.08rem;
        height: inherit;
        flex: 1;
        li {
          display: flex;
          align-items: center;
          height: 0.32rem;
          border-radius: 0.08rem;
          padding: 0 0.08rem;
          max-width: 1.25rem;
          font-size: 0.14rem;
          margin: 0 0.04rem;
          background-color: rgba(0, 0, 0, 0.06);
          cursor: pointer;
          &.current {
            background: #fff;
            border: 1px solid #EAEAEA;
          }
          &:first-child {
            margin-left: 0;
          }
          &:last-child {
            margin-right: 0;
          }
          .file-name {
            flex: 1;
            @include textOverflow(1);
          }
          .icon-close {
            width: 0.18rem;
            height: 0.18rem;
          }
        }
      }
    }
  }
  .file-conatiner {
    flex: 1;
    position: relative;
    .pdf-viewer {
      position: absolute;
      left: 0;
      top: 0;
      border: none;
      background-color: transparent;
      width: 100%;
      height: 100%;
      border-bottom-left-radius: 0.12rem;
      border-bottom-right-radius: 0.12rem;
      z-index: 0;
      opacity: 0;
      transition: all .5s;
      &.active {
        z-index: 1;
        opacity: 1;
      }
    }
  }
  .resize-able-container {
    position: absolute;
    left: 100%;
    top: 0;
    width: .24rem;
    height: 100%;
    cursor: col-resize;
  }
}
</style>
