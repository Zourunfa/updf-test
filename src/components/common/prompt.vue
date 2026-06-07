<template>
  <Transition name="fade">
    <template v-if="props.cache">
      <div :class="`prompt ${className} ${position}`" v-show="model" v-click-outside="clickOutSide">
        <button v-if="props.closeBtn"class="close" @click="model = false"><img src="@/assets/images/icon/icon-close-prompt-24.svg" v-svg-inline /></button>
        <slot />
      </div>
    </template>
    <template v-else>
      <div :class="`prompt ${className} ${position}`" v-if="model" v-click-outside="clickOutSide">
        <button v-if="props.closeBtn"class="close" @click="model = false"><img src="@/assets/images/icon/icon-close-prompt-24.svg" v-svg-inline /></button>
        <slot />
      </div>
    </template>
  </Transition>
</template>

<script setup>
import { getRandomInt } from '@/libs/tools';
import { watch } from 'vue';
import { nextTick } from 'vue';
import { onUnmounted } from 'vue';
import { onMounted } from 'vue';
import { ref } from 'vue';

const props = defineProps({
  position: {
    type: String,
    default: 'top'
  },
  autoSetPosition: { // 是否自动计算位置(根据当前窗口是否被遮挡)
    type: Boolean,
    default: false
  },
  clickOutsideHidden: { // 点击区域外是否隐藏
    type: Boolean,
    default: false,
  },
  closeBtn: { // 是否显示关闭按钮
    type: Boolean,
    default: true
  },
  cache: { // 是否需要缓存(即使用v-show判断是否弹出)
    type: Boolean,
    default: false,
  }
})
const model = defineModel()
const position = ref('top')
const className = 'prompt-' + new Date().getTime() + '-' + getRandomInt(1, 1000)
// 点击区域外隐藏
let lastShowAt = 0
const clickOutSide = () => {
  if (props.clickOutsideHidden) {
    if (model.value && new Date().getTime() - lastShowAt > 100) model.value = false
  }
}

let intersectObserver = null
const listenIsInterse = () => {
  intersectObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      // intersectionRatio: 可视区域内占比，< 1说明部分有遮挡，位置放到相反方向去
      if (entry.intersectionRatio < 1) {
        if (position.value === 'bottom') {
          position.value = 'top'
        } else if (position.value === 'top') {
          position.value = 'bottom'
        } else if (position.value === 'left') {
          position.value = 'right'
        } else if (position.value === 'right') {
          position.value = 'left'
        }
      }
      unlistenIsInterse()
    })
  })
  nextTick(() => {
    setTimeout(() => {
      intersectObserver.observe(document.querySelector(`.${className}`))
    }, 10)
  })
}

const unlistenIsInterse = () => {
  if (intersectObserver) {
    intersectObserver.disconnect()
    intersectObserver = null
  }
}

watch(() => model.value, (val) => {
  if (val) {
    // 记录上次打开的时间
    lastShowAt = new Date().getTime()
  }
  if (props.autoSetPosition) {
    if (val) {
      listenIsInterse()
    } else {
      unlistenIsInterse()
      setTimeout(() => {
        position.value = props.position
      }, 50)
    }
  }
})

onMounted(() => {
  position.value = props.position
})
onUnmounted(() => {
  unlistenIsInterse()
})
</script>

<style lang="scss" scoped>
.prompt {
  box-shadow: var(--color-prompt-boxshadow);
  background: var(--color-prompt-bg);
  border: 1px solid var(--color-prompt-border);
  border-radius: .12rem;
  box-sizing: border-box;
  position: absolute;
  &.top {
    left: 0;
    bottom: 103%;
  }
  &.bottom {
    left: 0;
    top: 103%;
  }
  .close {
    width: .24rem;
    height: .24rem;
    position: absolute;
    right: .1rem;
    top: .1rem;
    border-radius: 9999px;
    overflow: hidden;
    cursor: pointer;
    transform: .5;
    &:hover {
      >svg {
        opacity: .5;        
      }
    }
  }
}
</style>
