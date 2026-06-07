<template>
  <main>
    <RouterView />
  </main>
</template>

<script setup>
import { RouterView } from 'vue-router'
</script>

<style scoped lang="scss">
main {
  width: 100vw;
  height: 100vh;
}
</style>
