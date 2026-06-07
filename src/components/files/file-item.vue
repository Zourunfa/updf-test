<template>
  <div class="file-item" :class="{ loading: props.loading }">
    <div class="file-thumb" v-loading="props.loading" v-if="props.showLogo">
      <img class="file-logo" src="@/assets/images/pdf-logo.png" />
    </div>
    <div class="file-index" v-if="props.showIndex"></div>
    <div class="file-info">
      <p class="file-name-wrapper" :title="props.showName">
        <span class="file-name">{{ props.showName }}</span>
        <span class="upload-progress" v-if="props.loading">{{ props.progress }}%</span>
      </p>
      <p class="file-size">PDF · {{ formatFileSize(props.size) }}<template v-if="props.totalPage"> · {{ props.totalPage }} {{ props.totalPage > 1 ? $t('pages') : $t('page') }}</template></p>
    </div>
    <button v-if="props.showControl" class="file-control" :class="{ active: moreControlVisibility }" @click.stop="handleMore"><img src="@/assets/images/icon/icon-more-32.svg" v-svg-inline /></button>
    <Prompt v-if="props.showControl" position="bottom" class="more-control" v-model="moreControlVisibility" :auto-set-position="true" :click-outside-hidden="true" :close-btn="false">
      <ul>
        <li @click.stop="handleOpenFile">{{ $t('Ask PDF') }}</li>
        <li @click.stop="handleDeleteFile" class="red">{{ $t('Delete') }}</li>
      </ul>
    </Prompt>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import Prompt from '../common/prompt.vue';
import { formatFileSize } from '@/libs/tools'
import { driveRecycle } from '@/api/drive'
import { chatStore, fileStore } from '@/stores';
import { watch } from 'vue';
import { ElMessage } from 'element-plus';
import { getCurrentInstance } from 'vue';
const props = defineProps({
  id: { // 文件ID
    type: String,
    default: '',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  showIndex: { // 是否显示序号
    type: Boolean,
    default: true,
  },
  showLogo: {// 是否显示logo
    type: Boolean,
    default: false,
  },
  showName: {
    type: String,
    default: '',
  },
  progress: {
    type: Number,
    default: 0,
  },
  size: {
    type: Number,
    default: 0,
  },
  totalPage: {
    type: Number,
    default: 0,
  },
  showControl: { // 是否显示更多操作
    type: Boolean,
    default: false,
  }
})

const { $t } = getCurrentInstance().proxy

const emits = defineEmits(['on-open', 'on-deleted'])
const moreControlVisibility = ref(false)
const handleMore = () => {
  const currentStatus = moreControlVisibility.value
  fileStore.fileListMoreToolsIndex++
  setTimeout(() => {
    moreControlVisibility.value = !currentStatus
  }, 10)
}

watch(() => fileStore.fileListMoreToolsIndex, (val) => {
  moreControlVisibility.value = false
})

// 打开文件
const handleOpenFile = () => {
  emits('on-open', props.id)
}

// 删除文件
const handleDeleteFile = () => {
  if (chatStore.chatFileId === props.id) {
    ElMessage.error($t('This file cannot be deleted because it is currently open.'))
    handleMore()
    return false
  }
  const data = {
    file_ids: [props.id]
  }
  driveRecycle(data).then(res => {
    emits('on-deleted', props.id)
  })
}
</script>

<style lang="scss" scoped>
.file-item {
  display: flex;
  padding: .12rem .08rem;
  margin: 0 0.08rem;
  cursor: pointer;
  position: relative;
  transition: all .3s;
  border-radius: .06rem;
  .file-index {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 .07rem;
    height: .18rem;
    font-size: .12rem;
    color: var(--color-black-dark);
    &::after {
      display: block;
      counter-increment: fileIndex;
      content: counter(fileIndex) ".";
    }
  }
  &::after {
    content: '';
    display: block;
    width: 95%;
    max-width: 3rem;
    height: 1px;
    background: #EAEAEA;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    margin: 0 auto;
  }
  &.loading {
    cursor: default;
  }
  &:hover {
    background-color: var(--color-body-bg);
  }
  .file-thumb {
    width: .48rem;  
    height: .48rem;
    border-radius: 2px;
    font-size: 0;
    margin-right: .08rem;
    .file-logo {
      width: 100%;
      height: 100%;
    }
    :deep(.el-loading-mask) {
      background-color: rgba($color: #000000, $alpha: 0.12);
      .circular {
        width: 50%;
        .path {
          stroke-width: 5px;
          stroke: var(--color-purple);
        }
      }
    }
  }
  .file-info {
    display: flex;
    flex-direction: column;
    justify-content: center;
    flex: 1;
    position: relative;
    max-width: calc(100% - 0.5rem - .12rem);
    box-sizing: border-box;
    .file-name-wrapper {
      display: flex;
      justify-content: space-between;
      color: var(--color-grey);
      font-size: .14rem;
      .file-name {
        display: block;
        line-height: .18rem;
        @include textOverflow(1);
        color: var(--color-black-dark);
        .upload-progress {
          padding-left: .24rem;
        }
      }
    }
    .file-size {
      color: var(--color-grey);
      opacity: .8;
      font-size: .14rem;
      margin-top: .04rem;
    }
  }
  .file-control {
    position: absolute;
    background: none;
    width: .32rem;
    height: .32rem;
    right: .08rem;
    top: 0;
    bottom: 0;
    margin: auto;
    cursor: pointer;
    :deep(svg) {
      rect {
        fill: transparent;
        transition: all .3s;
      }
    }
    &:hover {
      :deep(svg) {
        rect {
          fill: #EAEAEA;
        }
      }
    }
    &.active {
      :deep(svg) {
        rect {
          fill: #DADADA;
        }
      }
    }
  }
  .more-control {
    right: .08rem;
    top: .5rem;
    width: max-content;
    left: auto;
    bottom: auto;
    padding: .08rem;
    z-index: 2;
    border-radius: .08rem;
    cursor: pointer;
    &.top {
      top: auto;
      bottom: .5rem;
    }
    ul {
      li {
        min-width: 1.24rem;
        min-height: .32rem;
        font-size: .14rem;
        padding: .075rem .12rem;
        box-sizing: border-box;
        transition: all .3s;
        border-radius: .08rem;
        &.red {
          color: #FF616A;
        }
        &:hover {
          background: var(--color-li-hover-bg);
        }
      }
    }
  }
  &.loading {
    cursor: not-allowed;
    .file-info {
      .file-name-wrapper {
        .file-name {
          color: var(--color-grey);
        }
      }
    }
    :deep(.el-loading-mask) {
      opacity: 0;
    }
  }
}
</style>