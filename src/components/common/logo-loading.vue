<template>
  <img class="logo-loading" src="@/assets/images/icon/icon-logo-loading.svg" v-svg-inline />
</template>

<style lang="scss" scoped>
.logo-loading {
  :deep(path) {
    animation: logo-loading 2s infinite ease-in-out;
  }
}
@keyframes logo-loading {
  0% {
    stroke-dasharray: 0, 100px;
  } 50% {
    stroke-dasharray: 15, 100px;
  } 100% {
    stroke-dasharray: 0, 100px;
  }
}
</style>