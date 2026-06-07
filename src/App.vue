<script setup>
import { RouterView } from 'vue-router'
import { onMounted } from 'vue';
import { appInit } from './services/init-service';
import { accountSdkInit } from './services/account-service';
onMounted(() => {
  appInit()
  accountSdkInit()
})
</script>

<template>
  <RouterView />
</template>

<style>
</style>
