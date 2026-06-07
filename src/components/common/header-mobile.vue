<template>
 <div class="mobile-header-control">
    <button class="mobile-control" :class="{ show: visibility }" @click="handleTaggleControl">
      <img src="@/assets/images/icon/icon-mobile-control-24.svg" v-svg-inline />
    </button>
    <span class="logo">UPDF AI</span>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const emits = defineEmits(['on-taggle'])

const visibility = ref(false)

/**
 * 切换菜单显示
 */
const handleTaggleControl = () => {
  visibility.value = !visibility.value
  emits('on-taggle', visibility.value)
}

defineExpose({
  handleTaggleControl
})
</script>

<style lang="scss" scoped>
.mobile-header-control {
  padding: .14rem;
  text-align: center;
  display: flex;
  position: relative;
  .mobile-control {
    width: .24rem;
    height: .24rem;
    position: absolute;
    left: .16rem;
    top: 0;
    bottom: 0;
    margin: auto;
    cursor: pointer;
  }
  .logo {
    display: inline-block;
    margin: 0 auto;
    font-size: .2rem;
    font-weight: bold;
    @include textColorGradient('90.89deg, #AB6AFF 2.68%, #1D92FF 65.01%, #27D8FF 99.24%', '#AB6AFF');
  }
}
</style>
