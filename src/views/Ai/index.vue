<template>
  <Login v-if="!userStore.isLogin" />
  <main v-else>
    <Transition name="fade">
      <div class="plan-exceed-dialog" v-show="appStore.planExceedVisibility">
        <Transition>
          <PlanExceed class="plan-exceed-wrapper" v-if="appStore.planExceedVisibility" :exceed-type="appStore.plandExceedType" />
        </Transition>
      </div>
    </Transition>
    <HeaderMobile ref="refHeaderMobile" class="header-mobile" @on-taggle="handleTaggleLeftNav" />
    <Transition name="fade">
      <div class="left-nav-screen" v-if="leftNavVisibility" @click="handleHideLeftNav"></div>
    </Transition>
    <RouterView class="left-nav" :class="{ show: leftNavVisibility }" v-if="userStore.isLogin" @on-close-mobile-nav="handleHideLeftNav" />
    <Chat class="chat-viewer" v-if="chatStore.chatType && userStore.isLogin" />
  </main>
</template>

<script setup>
import HeaderMobile from '@/components/common/header-mobile.vue'
import Login from '@/components/user/login.vue'
import PlanExceed from '@/components/user/plan-exceed.vue'
import { RouterView, useRoute } from 'vue-router'
import Chat from '@/components/chat/index.vue'
import { chatStore, userStore, appStore } from '@/stores'
import { onMounted } from 'vue';
import { getPlanUsage } from '@/services/app-service';
import { getDefaultTargetLang } from '@/services/chat-service';
import { ref } from 'vue'
import { clearAllMessageToDB } from '@/db/modles/messages'
import { watch } from 'vue'

const route = useRoute()

// 左侧部分显示状态(主要用于手机版)
const leftNavVisibility = ref(false)
const refHeaderMobile = ref(null)
const handleTaggleLeftNav = () => {
  leftNavVisibility.value = !leftNavVisibility.value
}

const handleHideLeftNav = () => {
  refHeaderMobile.value.handleTaggleControl()
}

// 页面有跳转时隐藏手机端左侧弹出菜单
watch(() => route.fullPath, () => {
  leftNavVisibility.value = false
})

onMounted(() => {
  if (userStore.isLogin) {
    getPlanUsage()
  }
  chatStore.chatTargetLang = getDefaultTargetLang()
  // 刷新或关闭页面时清空历史记录，以便刷新页面时重新从服务端获取历史记录
  window.addEventListener('beforeunload', () => {
    clearAllMessageToDB()
  })
})
</script>

<style scoped lang="scss">
.plan-exceed-dialog {
  position: fixed;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
  background-color: rgba($color: #000000, $alpha: 0.5);
  .plan-exceed-wrapper {
    position: absolute;
    height: max-content;
    width: max-content;
    left: 0;
    top: 0;
    right: 0;
    bottom: 0;
    margin: auto;
  }
}
main {
  width: calc(100vw - 48px);
  height: calc(100% - 48px);
  display: flex;
  justify-content: space-around;
  margin: 0 auto;
  margin-top: 24px;
  box-sizing: border-box;
  .left-nav {
    :deep(.mobile-close) {
      display: none;
    }
  }
  .left-nav-screen {
    display: none;
  }
  .header-mobile {
    display: none;
  }
}
@media screen and (max-width: 900px) {
  main {
    width: 100vw;
    margin-top: 0;
    flex-direction: column;
    height: calc(100% - 0px);
    .header-mobile {
      display: flex;
      border-bottom: 1px solid #0000000F;
    }
    .left-nav-screen {
      display: block;
      position: fixed;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      z-index: 100;
    }
    .left-nav {
      position: fixed;
      left: 0;
      top: 0;
      z-index: 101;
      opacity: 0;
      height: 100%;
      width: 85%!important;
      max-width: 100%;
      transition: all .5s;
      transform: translateX(-100%);
      border-top-left-radius: 0;
      border-bottom-left-radius: 0;
      &.show {
        transform: translateX(0);
        opacity: 1;
      }
      :deep(.mobile-close) {
        display: block;
        width: .24rem;
        height: .24rem;
        margin-left: .12rem;
        .mobile-close-icon {
          width: 100%;
          height: 100%;
        }
      }
      :deep(.header) {
        .add-new-file {
          .file-list-prompt {
            left: auto;
            right: 0;
            max-width: 3.5rem;
          }
        }
      }
    }
    :deep(.chat-container) {
      margin: 0 auto;
      width: 100%;
      flex: 1;
      background-color: transparent;
    }
  }
}
@media screen and (max-width: 500px) {
  main {
    // height: calc(100vh - 64px);
    .left-nav {
      :deep(.header) {
        .add-new-file {
          .file-list-prompt {
            max-width: 3rem;
            right: -0.2rem;
          }
        }
      }
    }
  }
}
</style>
