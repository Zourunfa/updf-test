<template>
  <!-- 该uploadFile组件主要是为了拖拽上传用的，需要隐藏，请勿删除 -->
  <UploadFile ref="refDropUploadFile" style="display: none;" @on-select="handleSelectFile" @on-progress="handleUploadProgress" @on-success="handleUploadSuccess" @on-error="handleUploadError"></UploadFile>
  <div class="file-list-container" v-loading="fileListLoading" :class="{ 'is-draging': isDragEnter, empty: !hasFileList }" @dragenter.prevent="handleDragEnter" @dragleave.prevent="handleDragleave" @dragover.prevent @drop.prevent="handleDropFile">
    <template v-if="hasFileList">
      <el-input v-if="props.showSearch" v-model="searchKeyword" class="search-input" :placeholder="$t('Search history')">
        <template #prefix>
          <img class="icon" src="@/assets/images/icon/icon-search-16.svg" v-svg-inline />
        </template>
      </el-input>
      <p v-if="props.showHeader" class="container-title">
        {{ $t('UPDF Cloud') }}
        <el-tooltip :content="$t('Upload File')" placement="top" effect="dark">
          <UploadFile ref="refUploadFile" class="upload-file-btn hover-translate" @on-select="handleSelectFile" @on-progress="handleUploadProgress" @on-success="handleUploadSuccess" @on-error="handleUploadError">
            <img class="icon-add" src="@/assets/images/icon/icon-add-24.svg" />
          </UploadFile>
        </el-tooltip>
      </p>
      <div class="file-list">
        <Scroll ref="refFileListScroll" :y="true" @on-scroll-bottom="handleScrollBottom" @on-scroll="handleScroll">
          <div>
            <FileItem v-if="uploadingFile.loading" v-loading="uploadingFile.loading" :loading="uploadingFile.loading" :show-name="uploadingFile.name" :progress="uploadingFile.progress" :size="uploadingFile.size"></FileItem>
            <FileItem v-for="file in fileStore.fileList" :key="file.id" :id="file.id" :show-name="file.show_name" :size="file.size" :show-control="true" @click="handleGotoFileChat(file)" @on-open="handleOpenFile" @on-deleted="handleDeletedFile"></FileItem>
            <div class="load-next-page" v-if="fileListNextLoading" v-loading="fileListNextLoading"></div>
          </div>
        </Scroll>
      </div>
      <div v-if="props.showFooter" class="bottom-btn-wrapper">
        <UploadFile ref="refUploadFile" class="bottom-upload-btn hover-translate" @on-select="handleSelectFile" @on-progress="handleUploadProgress" @on-success="handleUploadSuccess" @on-error="handleUploadError">
          <img class="icon-add" src="@/assets/images/icon/icon-add-24.svg" />
          {{ $t('Upload File') }}
        </UploadFile>
      </div>
    </template>
    <div class="empty-container" v-show="!hasFileList">
      <img class="empty-icon" src="@/assets/images/empty.svg" />
      <p class="title"><img class="icon-hand" src="@/assets/images/icon/icon-emoji-hand.png" /><span>{{ $t('Hi, I am') }} <span>UPDF AI</span></span></p>
      <p class="desc">{{ $t('Upload a PDF to UPDF Cloud and start conversations with your AI assistant.') }}</p>
      <UploadFile ref="refUploadFile" class="upload-file-btn hover-translate" @on-select="handleSelectFile" @on-progress="handleUploadProgress" @on-success="handleUploadSuccess" @on-error="handleUploadError">
        {{ $t('Upload File') }}
      </UploadFile>
    </div>
  </div>
</template>

<script setup>
import UploadFile from '@/components/common/upload-file.vue'
import FileItem from '@/components/files/file-item.vue'
import Scroll from '@/components/common/scroll.vue'
import { chatStore, fileStore } from '@/stores';
import { getFileList } from '@/api/file'
import { ElMessage } from 'element-plus';
import { computed, reactive } from 'vue';
import { ref, onMounted, getCurrentInstance } from 'vue'
import { useRouter } from 'vue-router';
import { addChatFile } from '@/services/chat-service';
import { delFileToDB, getFileModleData } from '@/db/modles/files';
import { chatTypeEnums } from '@/enums/chat';
import { findIndex, findLast } from 'lodash';
import { nextTick } from 'vue';
const { $t } = getCurrentInstance().proxy
const props = defineProps({
  showHeader: { // 显示头部上传
    type: Boolean,
    default: true
  },
  showFooter: { // 显示地步上传
    type: Boolean,
    default: false
  },
  showSearch: { // 显示搜索
    type: Boolean,
    default: false
  },
  autoOpenWhenUpload: { // 上传成功后是否自动打开
    type: Boolean,
    default: false
  }
})

const emits = defineEmits('on-upload-success')

const refFileListScroll = ref(null)

const fileListLimit = 15
const fileListLoading = ref(false)
const fileListNextLoading = ref(false)
const $router = useRouter()
const refUploadFile = ref(null)
const refDropUploadFile = ref(null)
const isDragEnter = ref(false)
// 是否有文件列表或者正在上传的文件
const hasFileList = computed(() => fileStore.fileList.length || uploadingFile.loading)

// 正在上传的文件
const uploadingFile = reactive({
  loading: false,
  name: '',
  size: 0,
  progress: 0,
})

let dragEnterTarget = null
const handleDragEnter = e => {
  console.log('enter drag')
  dragEnterTarget = e.target
  isDragEnter.value = true
}

const handleDragleave = e => {
  if (dragEnterTarget === e.target) {
    console.log('live drag')
    isDragEnter.value = false
  }
}

const handleDropFile = e => {
  console.log('end drag')
  isDragEnter.value = false
  refDropUploadFile.value.handleSelectedFile(e.dataTransfer.files[0])
}

/**
 * 选择文件后
 * @param {File} file 
 */
const handleSelectFile = file => {
  uploadingFile.loading = true
  uploadingFile.progress = 0
  uploadingFile.name = file.name
  uploadingFile.size = file.size
}

/**
 * 上传进度
 * @param {Number} progress 
 */
const handleUploadProgress = progress => {
  uploadingFile.progress = progress
}

/**
 * 上传成功
 * @param {Object} fileData 
 */
const handleUploadSuccess = fileData => {
  uploadingFile.loading = false
  fileStore.fileList.unshift(fileData)
  emits('on-upload-success')
  if (props.autoOpenWhenUpload) {
    ElMessage.success($t('Upload success.'))
    handleGotoFileChat(fileData)
  }
}

/**
 * 上传失败
 * @param {String} msg 
 * @param {Object} err 
 */
const handleUploadError = (msg, err) => {
  uploadingFile.loading = false
}

const handleScroll = (x, y) => {
  fileStore.fileListScrollY = y
}

const handleScrollBottom = () => {
  handleLoadFileList()
}

/**
 * 加载文件列表
 */
const handleLoadFileList = async () => {
  if (fileListLoading.value || fileStore.fileListIsEnd || fileListNextLoading.value) return
  fileListNextLoading.value = true
  try {
    const params = {
      dir_id: 0,
      dir_type: 2,
      stared: 0,
      limit: fileListLimit,
      next_token: fileStore.fileListNextToken
    }
    if (params.next_token) {
      fileListNextLoading.value = true
    } else {
      fileListLoading.value = true
    }
    const { data } = await getFileList(params)
    fileStore.fileListNextToken = data.next_token
    if (data.list) fileStore.fileList.push(...data.list)
    if (!data?.next_token) fileStore.fileListIsEnd = true
    setTimeout(() => {
      fileListNextLoading.value = false
    }, 1000)
  } catch (e) {
    console.log(e)
  }
  fileListLoading.value = false
}

/**
 * 删除文件后
 * @param {*} id 
 */
const handleDeletedFile = id => {
  // 从文件列表中删除
  const fileListIndex = findIndex(fileStore.fileList, file => file.id === id)
  if (fileListIndex >= 0) fileStore.fileList.splice(fileListIndex, 1)
  // 从已打开的文件列表中删除
  const chatFileIndex = findIndex(chatStore.chatFiles, file => file.id === id)
  if (chatFileIndex >= 0) chatStore.chatFiles.splice(chatFileIndex, 1)
  const openedFileIndex = findIndex(chatStore.openedChatFiles, file => file.id === id)
  if (openedFileIndex >= 0) {
    chatStore.openedChatFiles.splice(openedFileIndex, 1)
    delFileToDB(id)
  }
  // 如果删除的是当前打开的文件，则跳转到首页
  if (id === chatStore.chatFileId) {
    $router.replace({
      name: 'AiHome'
    })
  }
}

/**
 * 打开文件
 * @param {*} id 
 */
const handleOpenFile = id => {
  const file = findLast(fileStore.fileList, (file) => file.id === id)
  handleGotoFileChat(file)
}

/**
 * 跳转到pdf对话
 */
const handleGotoFileChat = file => {
  const chatFile = getFileModleData(file)
  chatStore.chatFileId = file.id
  chatStore.chatType = chatTypeEnums.fileTalk
  addChatFile(chatFile).then(() => {
    $router.push({
      name: 'AiPdf',
      params: {
        id: file.id
      }
    })
  })
}

onMounted(() => {
  if (!fileStore.fileList.length) {
    fileStore.fileListIsEnd = false
    fileStore.fileListNextToken = ''
    handleLoadFileList()
  } else {
    // 滚动到上次记录的位置
    refFileListScroll.value.scrollTo(0, fileStore.fileListScrollY)
  }
})
</script>

<style scoped lang="scss">
.file-list-container {
  background-color: var(--color-white);
  margin: 0 .16rem .16rem;
  flex: 1;
  box-sizing: border-box;
  border-radius: .08rem;
  overflow: hidden;
  z-index: 0;
  position: relative;
  .search-input {
    height: 40px;
    width: calc(100% - 0.2rem * 2);
    margin: 0.16rem auto 0;
    box-sizing: border-box;
    :deep(.el-input__wrapper) {
      border-radius: 8px;
      background-color: var(--color-white);
      border: none;
      box-shadow: none;
    }
  }
  .container-title {
    display: flex;
    justify-content: space-between;
    padding: .15rem .16rem;
    color: var(--color-grey);
    .upload-file-btn {
      width: .24rem;
      height: .24rem;
      cursor: pointer;
      .icon-add {
        width: 100%;
        height: 100%;
      }
    }
  }
  .file-list {
    flex: 1;
    padding: 0;
    box-sizing: border-box;
    position: relative;
    height: calc(100% - 0.72rem);
    counter-reset: fileIndex;
    :deep(.file-item:last-child .file-info::after) {
      display: none;
    }
    .load-next-page {
      width: 100%;
      height: .6rem;
    }
  }
  .bottom-btn-wrapper {
    width: 100%;
    height: .72rem;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 0rem 0.2rem;
    box-sizing: border-box;
    &::after {
      display: block;
      content: ' ';
      width: 100%;
      height: .2rem;
      background: linear-gradient(180deg, rgba(242, 242, 242, 0) 0%, #F2F2F2 100%);
      position: absolute;
      top: 0;
      top: -.2rem;
    }
    .bottom-upload-btn {
      width: 100%;
      height: .4rem;
      font-size: .14rem;
      border: 1px solid rgba($color: #000000, $alpha: 0.08);
      background-color: var(--color-white);
      border-radius: .08rem;
      display: flex;
      justify-content: center;
      align-items: center;
    }
  }
  &.is-draging {
    box-shadow: inset 0 0 0 2px var(--color-purple);
    background-color: rgba($color: #A07EFF, $alpha: 0.1);
  }
  &.empty {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    .empty-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 90%;
      .empty-icon {
        width: 1.22rem;
      }
      .title {
        margin-top: .16rem;
        font-size: .16rem;
        color: var(--color-grey-light);
        display: flex;
        justify-content: center;
        align-items: center;
        .icon-hand {
          width: .18rem;
        }
        span {
          :deep(span) {
            font-weight: bold;
            @include textColorGradient('90deg, #9E53FF 0%, #428EFF 100%', #9E53FF);
          }
        }
      }
      .desc {
        font-size: .14rem;
        text-align: center;
        max-width: 2.68rem;
        color: var(--color-grey-light);
        margin: .12rem 0 .24rem;
      }
      .upload-file-btn {
        width: 100%;
        max-width: 2.68rem;
        height: .4rem;
        display: flex;
        justify-content: center;
        align-items: center;
        color: var(--color-white);
        font-size: .14rem;
        background-color: var(--color-purple);
        border-radius: .08rem;
      }
    }
  }
}

</style>
