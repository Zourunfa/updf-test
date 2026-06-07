<template>
  <transition name="fade">
    <div class="tools tools-full small-border" v-show="isFullTools">
      <div class="tool-group">
        <el-tooltip :content="$t('Zoom In')" placement="top" effect="dark">
          <button class="zoom-in" @click="Tools.zoomIn()"></button>
        </el-tooltip>
        <el-dropdown @command="handleZoom" placement="top">
          <span class="current-zoom-level">{{ parseInt(currentZoom * 100) }}%</span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item :command="{ zoomTo: 5 }">500%</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 3 }">300%</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 2 }">200%</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 1.5 }">150%</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 1.25 }">125%</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 1 }">100%</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 0.75 }">75%</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 0.5 }">50%</el-dropdown-item>
              <el-dropdown-item :command="{ fitMode: 'fitPage' }" divided>{{ $t('Fit Page') }}</el-dropdown-item>
              <el-dropdown-item :command="{ fitMode: 'fitPage' }">{{ $t('Fit Height') }}</el-dropdown-item>
              <el-dropdown-item :command="{ fitMode: 'fitWidth' }">{{ $t('Fit Width') }}</el-dropdown-item>
              <el-dropdown-item :command="{ zoomTo: 1 }">{{ $t('Actual Size') }}</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-tooltip :content="$t('Zoom Out')" placement="top" effect="dark">
          <button class="zoom-out" @click="Tools.zoomOut()"></button>
        </el-tooltip>
      </div>
      <div class="tool-group">
        <el-tooltip :content="$t('First Page')" placement="top" effect="dark">
          <button class="first-page" @click="Tools.setCurrentPage('first')"></button>
        </el-tooltip>
        <el-tooltip :content="$t('Previous Page')" placement="top" effect="dark">
          <button class="prev-page" @click="Tools.setCurrentPage('prev')"></button>
        </el-tooltip>
        <div class="current-page">{{ currentPage }}<span>/</span>{{ totalPageCount }}</div>
        <el-tooltip :content="$t('Next Page')" placement="top" effect="dark">
          <button class="next-page" @click="Tools.setCurrentPage('next')"></button>
        </el-tooltip>
        <el-tooltip :content="$t('Last Page')" placement="top" effect="dark">
          <button class="last-page" @click="Tools.setCurrentPage('last')"></button>
        </el-tooltip>
      </div>
      <div class="tool-group">
        <button class="close" @click="toggleShowMade(0)"></button>
      </div>
    </div>
  </transition>
  <transition name="fade">
    <div class="tools tools-small small-border" v-show="!isFullTools && isShowSmallTool">
      <span class="current-page" @click="toggleShowMade(1)">{{ currentPage }}<span>/</span>{{ totalPageCount }}</span>
    </div>
  </transition>
</template>

<script setup>
import Tools from './Tools'
import { getCurrentInstance, ref, watch } from 'vue'

const $Core = Tools.Core
const { $t } = getCurrentInstance().proxy

const isFullTools = ref(true) // 全工具栏，默认居中显示
const isShowSmallTool = ref(false) // 小工具栏(只有分页)，切换为小工具栏切滚动页面时才会显示，停止滚动页面3秒后隐藏
const totalPageCount = ref(1) // 总页数
totalPageCount.value = Tools.getPageCount()
const currentPage = ref(1) // 当前页
const currentZoom = ref(Tools.getZoom())

// 小工具栏模式时：页数有变化时显示，显示3秒后隐藏
let smallToolHiddenTimeout = null
watch(currentPage, () => {
  if (!isFullTools.value) {
    if (smallToolHiddenTimeout) clearTimeout(smallToolHiddenTimeout)
    isShowSmallTool.value = true
    smallToolHiddenTimeout = setTimeout(() => {
      isShowSmallTool.value = false
    }, 3000)
  }
})

// 监听页面切换时
$Core.documentViewer.addEventListener('pageNumberUpdated', (pageNumber) => {
  currentPage.value = pageNumber
})

// 监听缩放时
$Core.documentViewer.addEventListener('zoomUpdated', (zoom) => {
  currentZoom.value = zoom
})

// 切换显示方式
const toggleShowMade = (mode = 0) => { // mode:0 隐藏，1:显示
  if (!mode) {
    isFullTools.value = false
    isShowSmallTool.value = false
  } else {
    isFullTools.value = true
    isShowSmallTool.value = false
  }
}
// 缩放
const handleZoom = data => {
  if (data.zoomTo != null) {
    Tools.zoomTo(data.zoomTo)
  } else if (data.fitMode != null) {
    Tools.setFitMode(data.fitMode)
  }
}
</script>

<style lang="scss" scoped>
// 移动端最大尺寸
$mobile-width: 400px;
.tools {
  height: 40px;
  width: auto;
  position: absolute;
  top: calc(100vh - 50px);
  right: 50%;
  transform: translate(50%, 0);
  background: #F7F7F7;
  box-sizing: border-box;
  box-shadow: 0px 2.5px 12.5px rgba(0, 0, 0, 0.15);
  backdrop-filter: blur(80px);
  border-radius: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all .5s;
  &.tools-full {
    button {
      width: 30px;
      height: 30px;
      border: none;
      cursor: pointer;
    }
    .tool-group {
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      button {
        border-radius: 6px;
        transition: all .3s;
        background-size: 100%!important;
        &:hover {
          background-color: #F0F0F0;
        }
        &:active {
          background-color: #FFFFFF;
        }
      }
      .zoom-in {
        background: url(./assets/icon-zoom-in.png) center no-repeat;
        margin: 0 10px;
      }
      .current-zoom-level {
        font-size: 12px;
        color: #353535;
        padding-right: 15px;
        text-align: center;
        cursor: pointer;
        position: relative;
        display: inline-block;
        &::after {
          content: " ";
          display: block;
          width: 7px;
          height: 5px;
          position: absolute;
          right: 0;
          top: 50%;
          transform: translateY(-50%);
          background: url(./assets/icon-dropdown.png) right center no-repeat;
          background-size: 7.5px 5px!important;
        }
      }
      .zoom-out {
        background: url(./assets/icon-zoom-out.png) center no-repeat;
        margin: 0 10px;
      }
      .first-page {
        background: url(./assets/icon-first-page.png) center no-repeat;
        margin-left: 10px;
      }
      .prev-page {
        background: url(./assets/icon-prev-page.png) center no-repeat;
      }
      .current-page {
        font-size: 12px;
        line-height: 14px;
        padding: 6px 13px;
        margin: 0 5px;
        background: #ffffff;
        border-radius: 4px;
        display: flex;
        span {
          display: inline-block;
          margin: 0 8px;
        }
      }
      .next-page {
        background: url(./assets/icon-next-page.png) center no-repeat;
      }
      .last-page {
        background: url(./assets/icon-last-page.png) center no-repeat;
        margin-right: 10px;
      }
      .close {
        background: url(./assets/icon-close.png) center no-repeat;
        margin: 0 10px;
      }
      &::after {
        content: " ";
        display: block;
        width: 0;
        height: 10px;
        border-right: 1px solid #9C9C9C;
        position: absolute;
        right: 0;
      }
      &:last-child {
        &::after {
          display: none;
        }
      }
    }
  }
  &.tools-small {
    right: 30px;
    transform: translate(0, 0);
    .current-page {
      cursor: pointer;
      font-size: 12px;
      line-height: 14px;
      padding: 6px 13px;
      margin: 0 5px;
      span {
        display: inline-block;
        margin: 0 8px;
      }
    }
  }
}
@media screen and (max-width: $mobile-width) {
  .tools {
    transform: translate(50%, 0) scale(0.7);
  }
}
</style>