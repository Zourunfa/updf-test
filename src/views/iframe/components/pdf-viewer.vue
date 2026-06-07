<template>
  <WebViewer
    :fileId="fileId"
    :fileUrl="fileUrl"
    :fileSize="fileSize"
    :fileName="fileName"
    @on-loaded="handleOnLoaded"
    @on-page-number-updated="handlePageNumberUpdated"
  ></WebViewer>
</template>

<script setup>
import WebViewer from '@/components/pdf-viewer/index.vue'
import { onMounted } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute()
const fileUrl = route.query.fileUrl
const fileId = route.query.fileId
const fileSize = (route.query.fileSize || 1)
const fileName = route.query.fileName

/**
 * 发送消息给付窗口
 * @param {*} action 
 * @param {*} params 
 */
const postMessageToParentWindow = (action, params = null) => {
  window.parent.postMessage({ action, params })
}

/**
 * 当前所在页数改变时
 * @param {*} pageNumber 
 */
const handlePageNumberUpdated = (file) => {
  postMessageToParentWindow('pageNumberUpdated', file)
}

/**
 * 文件加载完成时
 * @param {*} file 
 */
const handleOnLoaded = (file) => {
  postMessageToParentWindow('fileLoaded', file)
}
onMounted(() => {
  postMessageToParentWindow('iframeLoaded')
})
</script>

<style>
body {
  overflow: hidden;
}
</style>
<style lang="scss" scoped>
</style>
