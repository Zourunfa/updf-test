<template>
  <el-scrollbar ref="refElScroll" :wrap-class="`scroll-wrap ${wrapClass}`" :view-class="`scroll-view ${viewClass}`" :noresize="true" :always="false" @scroll="handleOnScroll">
    <slot />
  </el-scrollbar>
</template>

<script setup>
import { getRandomInt } from '@/libs/tools';
import { shallowRef } from 'vue';
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
const props = defineProps({})

const now = new Date().getTime()
const randomInt = getRandomInt(1, 1000)
const wrapClass = `scroll-wrapper-${now}-${randomInt}`
const viewClass = `scroll-view-${now}-${randomInt}`
const wrapEl = shallowRef(null), viewEl = shallowRef(null)

const refElScroll = ref(null)

const emits = defineEmits([
  'on-scroll', // 滚动时
  'on-scroll-top', // 到顶部时
  'on-scroll-bottom', // 到底部时
  'on-refresh' // 内容变化时
])

// 当前滚动的位置
let currentX = 0, currentY = 0, 
    wrapWidth = 0, wrapHeight = 0, // 外层盒子宽高（内容变化时自动更新）
    viewWidth = 0, viewHeight = 0 // 滚动盒子宽高（内容变化时自动更新）
const handleOnScroll = (data) => {
  currentX = data.scrollLeft
  currentY = data.scrollTop
  if (currentY < 50) {
    emits('on-scroll-top')
  } else if (currentY >= (viewHeight - wrapHeight - 100)) {
    emits('on-scroll-bottom')
  }
  emits('on-scroll', currentX, currentY)
}

let scrollTransitionTimer = null,
    transitionXStep = 0, // x轴每一帧滚动的距离
    transitionYStep = 0, // y轴每一帧滚动的距离
    scrollCount = 0, // 过渡滚动需要执行的次数
    scrolledCount = 0, // 已执行的次数
    lastScrollToY = -1,
    lastScrollToX = -1
/**
 * 滚动到指定位置
 */
const scrollTo = (x, y, duration = 0) => {
  if (lastScrollToX === x && lastScrollToY === y) return false
  lastScrollToY = y
  lastScrollToX = x
  if (duration) {
    if (scrollTransitionTimer) {
      clearInterval(scrollTransitionTimer)
    }
    scrollCount = Math.ceil(duration / 16)
    if (scrolledCount >= scrollCount) scrolledCount = 0
    transitionXStep = Math.ceil((x - currentX) / scrollCount)
    transitionYStep = Math.ceil((y - currentY) / scrollCount)
    scrollTransitionTimer = setInterval(() => {
      if (scrolledCount >= scrollCount) {
        clearInterval(scrollTransitionTimer)
        scrollTransitionTimer = null
        scrollCount = 0
        scrolledCount = 0
        lastScrollToX = -1
        lastScrollToY = -1
        return false
      }
      scrolledCount++
      let nextX = currentX + transitionXStep
      let nextY = currentY + transitionYStep
      nextX = nextX > x ? x : nextX
      nextY = nextY > y ? y : nextY
      console.log(nextX, nextY)
      refElScroll.value.scrollTo(nextX, nextY)  
    }, 16)
  } else {
    refElScroll.value.scrollTo(x, y)
  }
}
// 滚动到顶部
const scrollToTop = (duration = 0) => {
  refElScroll.value.scrollTo(currentX, 0, duration)
}
// 滚动到底部
const scrollToBottom = (duration = 0) => {
  viewHeight = document.querySelector(`.${viewClass}`).clientHeight
  wrapHeight = document.querySelector(`.${wrapClass}`).clientHeight
  // 如果已经滚动到顶部了，则直接返回
  if (currentY >= viewHeight - wrapHeight) return false
  scrollTo(currentX, viewHeight - wrapHeight, duration)
}
// 滚动到左边
const scrollToLeft = (duration = 0) => {
  refElScroll.value.scrollTo(0, currentX, duration)
}
// 滚动到右边
const scrollToRight = (duration = 0) => {
  viewWidth = document.querySelector(`.${viewClass}`).clientWidth
  wrapWidth = document.querySelector(`.${wrapClass}`).clientWidth
  // 如果已经滚动到顶部了，则直接返回
  if (currentX >= viewWidth - wrapWidth) return false
  scrollTo(viewWidth - wrapWidth, currentY, duration)
}

let childrenObserver = null
let resizeObsiver = null
const listenViewRefresh = () => {
  const wrapEl = document.querySelector(`.${wrapClass}`)
  // 选择要监测的元素
  const viewEl = document.querySelector(`.${viewClass}`)
  // 设置外层和内层宽高
  function setWidthAndHeight() {
    wrapWidth = wrapEl.clientWidth
    wrapHeight = wrapEl.clientHeight
    viewWidth = viewEl.clientWidth
    viewHeight = viewEl.clientHeight
  }
  if (viewEl) {
    // 创建一个 MutationObserver 实例
    childrenObserver = new MutationObserver(function (mutationsList, observer) {
      // 遍历变动列表 mutationsList
      for (let mutation of mutationsList) {
        // 检查是否有子节点变动
        if (mutation.type === 'childList') {
          setWidthAndHeight()
          emits('on-refresh')
        }
      }
    })
    // 配置观察选项
    const observerOptions = {
        childList: true, // 监测子节点的变动
        attributes: true, // 监测属性的变动
    }
    // 开始观察目标元素
    childrenObserver.observe(viewEl, observerOptions)
    // 检测滚动盒子元素高度变化时,更新滚动条
    resizeObsiver = new ResizeObserver(entries => {
      nextTick(() => {
        refElScroll.value.update()
        console.log('scroll updated')
        setWidthAndHeight()
      })
    })
    resizeObsiver.observe(wrapEl)
  }
  setWidthAndHeight()
}

defineExpose({
  wrapEl,
  viewEl,
  // 当前滚动坐标
  currentX,
  currentY, 
  // 滚动盒子大小(窗口大小)
  wrapWidth, 
  wrapHeight,
  // 滚动区域大小
  viewWidth,
  viewHeight,
  scrollTo,
  scrollToTop,
  scrollToBottom,
  scrollToLeft,
  scrollToRight
})
onMounted(() => {
  wrapEl.value = document.querySelector(`.${wrapClass}`)
  viewEl.value = document.querySelector(`.${viewClass}`)
  listenViewRefresh()
})
onUnmounted(() => {
  if (childrenObserver) childrenObserver.disconnect()
  if (resizeObsiver) resizeObsiver.disconnect()
})
</script>

<style scoped lang="scss">
.scroll-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
  position: relative;
  >div {
    width: max-content;
    height: max-content;
    &.scrollX {
      height: 100%;
    }
    &.scrollY {
      width: 100%;
    }
  }
}
</style>