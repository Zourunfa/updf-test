<template>
  <div :loading="btnLoading"><slot></slot><input v-show="!btnLoading" type="file" accept=".pdf,.PDF" title="" @change="handleSelectedFile" /></div>
</template>

<script setup>
import { fileUpload, fileUploadDone } from '@/api/file'
import { errorCodeEnums, planExceedTypeEnums } from '@/enums/base'
import { formatFileSize, isFile, sprintf } from '@/libs/tools'
import { getFileHash } from '@/libs/utils'
import { showPlanExceedDialog } from '@/services/app-service'
import { getOSSClient } from '@/services/oss-service'
import { getPdfPageCount, getPdfIsEncrypted, getPdfLogoAsFile } from '@/services/pdf-service'
import { ElMessage } from 'element-plus'
import { toLower } from 'lodash'
import { ref, getCurrentInstance } from 'vue'

const { $t } = getCurrentInstance().proxy

const emits = defineEmits(['on-select', 'on-progress', 'on-success', 'on-error'])

const btnLoading = ref(false)
let localFileData = null // 选择的本地文件对象
let localFileLogoData = null // 选择的本地文件logo File对象
/**
 * 选择并上传文件
 * @param {File|Event} data File对象或者Event对象
 */
const handleSelectedFile = async data => {

  if (isFile(data)) {
    localFileData = data
  } else {
    localFileData = data.target.files[0]
  }
  event.target.value = ''
  const fileExt = localFileData.name.split('.').pop()
  if (toLower(fileExt) !== 'pdf') {
    ElMessage.error($t('Please select PDF file format.'))
    return false
  }
  const maxFileSize = 2 * 1024 * 1024 * 1024
  if (localFileData.size > maxFileSize) {
    ElMessage.error(sprintf($t('Your file is too large, the maximum file size is %s.'), formatFileSize(maxFileSize)))
    return false
  }
  btnLoading.value = true
  emits('on-select', localFileData)
  try {
    const fileHash = await getFileHash(localFileData)
    const tmpPath = URL.createObjectURL(localFileData)
    const uploadFileBody = {
      name: localFileData.name,
      device_location: tmpPath,
      pid: 0,
      file_hash: fileHash,
      size: localFileData.size,
      dir_type: 2
    }
    const { data } = await fileUpload(uploadFileBody)
    if (!data?.fast_upload) {
      // 接口返回的临时上传凭证和文件信息
      const { credentials, file } = data
      // 上传文件
      const uploadRes = await handleUploadFile(credentials, file, uploadFileBody)
      // 获取并上传logo
      getPdfLogoAsFile(localFileData).then(async logoFile => {
        localFileLogoData = logoFile
        handleUploadFileLogo(credentials)
      })
      // 上传成功
      if (uploadRes?.res?.status === 200) {
        const uploadDoneRes = await handleUploadDown(file)
       
        console.log(uploadDoneRes.file,'---uploadDoneRes.file')
        emits('on-success', uploadDoneRes.file)
      } else {
        emits('on-error', $t('Upload failed'), uploadRes)
      }
    } else {
      emits('on-progress', 100)
      setTimeout(() => {
        emits('on-success', data.file)
      }, 1000)
    }
  } catch (err) {
    const msg = err?.message || err?.msg || $t('Upload failed')
    emits('on-error', msg, err)
    if (err?.code === errorCodeEnums.file_size_exceed) {
      showPlanExceedDialog(planExceedTypeEnums.file_size)
    } else {
      ElMessage.error(msg)
    }
  }
  btnLoading.value = false
}

/**
 * 上传文件
 * @param {Object} credentials fileUpload接口返回的oss密钥token等信息
 * @param {Object} file fileUpload接口返回的file对象
 * @param {Object} uploadFileBody 获取上传文件对象，用于刷新oss密钥和token
 */
let ossClient = null
const handleUploadFile = async (credentials, file, uploadFileBody) => {
  // 获取阿里云oss客户端
  ossClient = getOSSClient(credentials, file, uploadFileBody)
  // 设置分片上传参数
  const options = {
      // 获取分片上传进度、断点和返回值。
    progress: (p, cpt, res) => {
      const currentProgress = parseInt(p * 100)
      emits('on-progress', currentProgress)
      console.log(p, cpt, res)
    },
    // 设置并发上传的分片数量。
    parallel: 4,
    // 设置分片大小。默认值为1 MB，最小值为100 KB。
    partSize: 1024 * 1024,
    // headers,
    // 自定义元数据，通过HeadObject接口可以获取Object的元数据。
    meta: { year: 2020, people: "test" },
    mime: "text/plain",
  };
  const uploadRes = await ossClient.multipartUpload(credentials.file_path, localFileData, options)
  return uploadRes
}

/**
 * 上传logo
 */
const handleUploadFileLogo = async (credentials) => {
  const uploadRes = await ossClient.multipartUpload(credentials.logo_path, localFileLogoData)
  return uploadRes
}

/**
 * 文件上传成功后通知服务器
 * @param {*} file 
 */
const handleUploadDown = async file => {
  // 是否有加密
  const isEncrypted = await getPdfIsEncrypted(localFileData)
  // 获取pdf页数
  const pageCount = await getPdfPageCount(localFileData)
  const body = {
    total_page: pageCount,
    size: file.size,
    file_hash: file.file_hash,
    id: file.id,
    has_pwd: isEncrypted ? 1 : 0
  }
  const { data } = await fileUploadDone(body)
  return data
}

defineExpose({
  handleSelectedFile
})
</script>

<style lang="scss" scoped>
div {
  position: relative;
  &.loading {
    cursor: not-allowed;
  }
  input {
    position: absolute;
    width: 100%;
    height: 100%;
    left: 0;
    top: 0;
    opacity: 0;
    cursor: pointer;
    &::-webkit-file-upload-button{
      cursor: pointer;
    }
  }
}
</style>
