<template>
  <transition name="fade" @after-leave="handleClosed">
    <div class="loading" v-show="dialogVisible">
      <canvas id="loading"></canvas>
      <p class="message" v-if="message">{{ message }}</p>
    </div>
  </transition>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue';

const props = defineProps({
  lineWidth: { // 半圆粗细
    type: Number,
    default: 35
  },
  arcWidth: { // 半圆直径
    type: Number,
    default: 45
  },
  message: { // loading文案
    type: String,
    default: 'Loading...'
  },
  remove: {
    type: Function,
    default: null
  },
  closed: {
    type: Function,
    default: null
  }
})

const dialogVisible = ref(false)
const message = ref(props.message)

const show = msg => {
  dialogVisible.value = true
  setMessage(msg)
  return this
}
const hide = () => {
  dialogVisible.value = false
}
const setMessage = msg => {
  message.value = msg
}

const handleClosed = () => {
  props.remove()
  if (props.closed != null) {
    props.closed()
  }
}

defineExpose({
  show,
  hide,
  setMessage
})

const lineWidth = props.lineWidth
const arcWidth = props.arcWidth
const canvasWidth = arcWidth * 4 + lineWidth

// 根据屏幕dpi，同比放大canvas，防止绘图模糊
const setupCanvas = (canvas, ctx) => {
  let width = canvasWidth,
      height = arcWidth / 2 + lineWidth,
      dpr = window.devicePixelRatio || 1.0
    canvas.style.width = width + "px"
    canvas.style.height = height + "px"
    canvas.height = height * dpr
    canvas.width = width * dpr
  if (dpr != 1.0 ) {
    ctx.scale(dpr, dpr)
  }
}

let requestAnimationFrameId = null
onMounted(() => {
  const canvas = document.getElementById('loading')
  const ctx = canvas.getContext('2d')
  setupCanvas(canvas, ctx)
  let limit = 0
  const colors = ['#FFC701', '#3EDF9C', '#36A8E8', '#C08FFF']
  ctx.lineCap = 'round'
  ctx.lineWidth = lineWidth / 2
  function drawLoading () {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const fullLengh = parseInt(limit)
    for (var i = 0; i <= fullLengh; i++) {
      ctx.beginPath()
      ctx.strokeStyle = colors[i]
      const endPI = fullLengh > i ? 0 : (1 - (limit - parseInt(limit))) * Math.PI
      ctx.arc(arcWidth / 2 + lineWidth / 2 + i * arcWidth, lineWidth / 2, arcWidth / 2, 1 * Math.PI, endPI, true)
      ctx.stroke()
      ctx.save()
    }
    if (limit > colors.length) {
      limit = 0
    }
    limit += 0.03
    requestAnimationFrameId = requestAnimationFrame(drawLoading)
  }
  drawLoading()
})
onUnmounted(() => {
  cancelAnimationFrame(requestAnimationFrameId)
})
</script>

<style lang="scss" scoped>
.loading {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 100;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba($color: #000000, $alpha: 0.5);
  .message {
    color: #fff;
    margin-top: 15px;
  }
}
</style>