<template>
  <transition name="fade">
    <div class="screen" v-if="isShow" @click="toggle()"></div>
  </transition>
  
  <div class="container" :class="{ show: isShow }">
    <div class="drag-down" v-touch:swipe.bottom="handleSwipedown"></div>
    <slot />
  </div>
</template>

<script setup>
import { ref } from "vue-demi"

const isShow = ref(false)

const toggle = () => {
  isShow.value = !isShow.value
}

const hide = () => {
  isShow.value = false
}

const handleSwipedown = (event) => {
  toggle()
}

defineExpose({
  toggle,
  hide
})
</script>

<style lang="scss" scoped>
.screen {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background: var(--modal-screen-bg);
  z-index: 10;
}
.container {
  position: fixed;
  left: 0;
  top: 100%;
  width: 100%;
  padding-bottom: 46px;
  background: #fff;
  border-top-left-radius: 30px;
  border-top-right-radius: 30px;
  z-index: 11;
  transform: translateY(0);
  transition: all .3s;
  &.show {
    transform: translateY(-100%);
  }
  .drag-down {
    width: 100%;
    padding: 6px 0 10px;
    margin-bottom: 24px;
    &::after {
      content: " ";
      display: block;
      width: 54px;
      height: 4px;
      margin: 0 auto;
      border-radius: 10px;
      background: #E1E1E1;
    }
  }
}
</style>