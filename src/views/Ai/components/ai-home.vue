<template>
  <section class="container">
    <div class="logo-container">
      <img class="logo" src="@/assets/images/icon/icon-logo-18.svg" v-svg-inline />
      UPDF AI
      <PlanBtn class="plan-usage-btn" @click="handleShowPlan()"></PlanBtn>
      <Prompt class="plan-prompt" v-model="planPromptVisiblity" position="bottom" :close-btn="false" :click-outside-hidden="true">
        <Plan class="btn-plan" @on-close="planPromptVisiblity = false"></Plan>
      </Prompt>
      <buttom class="mobile-close" @click="emits('on-close-mobile-nav')"><img class="mobile-close-icon" src="@/assets/images/icon/icon-close-prompt-24.svg" /></buttom>
    </div>
    <div class="user-container">
      <div class="user-wrapper" @click="handleUserClick()">
        <button class="btn-avatar" :style="{ backgroundImage: `url(${userStore.userInfo?.headerImg})` }"></button>
        <div class="user-info">
          <p class="user-name hover-translate">{{ userStore.userInfo?.nickName }}</p>
          <p class="user-type hover-translate">{{ userStore.userInfo?.companyUser ? $t('Company Account') : $t('Personal Account') }}</p>
          <p class="user-email hover-translate">{{ userStore.userInfo?.email }}</p>
        </div>
      </div>
    </div>
    <FileList :auto-open-when-upload="true"></FileList>
  </section>
</template>

<script setup>
import { onMounted } from 'vue'
import Prompt from '@/components/common/prompt.vue'
import Plan from '@/components/user/plan.vue'
import PlanBtn from '@/components/user/plan-btn.vue'
import FileList from '@/components/files/file-list.vue'
import { chatStore, userStore } from '@/stores';
import { chatTypeEnums } from '@/enums/chat';
import { isLogin, showAccountCenter, showLogin } from '@/services/account-service';
import { ref } from 'vue';
import { getPlanUsage } from '@/services/app-service'

const emits = defineEmits(['on-close-mobile-nav'])

const planPromptVisiblity = ref(false)

// 展示或隐藏plan卡片，展示时刷新plan
const handleShowPlan = () => {
  planPromptVisiblity.value = !planPromptVisiblity.value
  if (planPromptVisiblity.value) {
    getPlanUsage()
  }
}

const handleUserClick = () => {
  if (isLogin()) {
    showAccountCenter()
  } else {
    showLogin()
  }
}

chatStore.chatId = 0
chatStore.chatType = chatTypeEnums.randomTalk
chatStore.chatFileId = 0

onMounted(() => {
})
</script>

<style lang="scss" scoped>
.container {
  display: flex;
  flex-direction: column;
  width: 30%;
  max-width: 380px;
  position: relative;
  z-index: 2;
  .logo-container {
    display: flex;
    align-items: center;
    justify-content: start;
    margin: .16rem;
    margin-bottom: 0;
    font-size: .16rem;
    font-weight: bold;
    position: relative;
    z-index: 1;
    color: var(--color-black-dark);
    .logo {
      width: .24rem;
      margin: 0.04rem;
    }
    .plan-usage-btn {
      margin-left: auto;
    }
    .plan-prompt {
      top: 120%;
      left: 0;
      margin: auto;
      width: max-content;
      border: none;
    }
  }
  .user-container {
    margin: .16rem;
    background-color: var(--color-white);
    border-radius: .12rem;
    padding: .08rem;
    box-sizing: border-box;
    .user-wrapper {
      display: flex;
      position: relative;
      padding: .16rem .08rem;
      .btn-avatar {
        width: .68rem;
        height: .68rem;
        min-width: .32rem;
        border: none;
        background-color: transparent;
        background-position: center;
        background-repeat: no-repeat;
        border-radius: 999px;
        background-size: 100%;
      }
      .user-info {
        flex: 1;
        display: flex;
        flex-direction: column;
        margin-left: .12rem;
        overflow: hidden;
        .user-name {
          font-size: .16rem;
          line-height: .2rem;
          font-weight: bold;
          @include textOverflow(1);
        }
        .user-type {
          margin: .04rem 0;
        }
        .user-type, .user-email {
          font-size: .14rem;
          color: var(--color-grey);
          line-height: .18rem;
          @include textOverflow();
        }
      }
    }
    .user-control {
      display: flex;
      flex-direction: column;
      li {
        font-size: .16rem;
        color: var(--color-black-dark);
        padding: .13rem .12rem;
        display: flex;
        justify-content: flex-start;
        align-items: center;
        cursor: pointer;
        .icon {
          margin-right: .16rem;
        }
      }
    }
  }
}
</style>
