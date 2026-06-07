<template>
  <div class="login-container">
    <header>
      <div class="header-bg" :style="{ opacity: headerBgOpacity }"></div>
      <div class="logo" @click="handleHome">
        <img src="@/assets/images/updf-logo.png" alt="">
        UPDF
      </div>
      <div class="btn-group">
        <button class="login hover-translate" @click="handleShowLogin">{{ $t('Log in') }}</button>
        <button class="buy hover-translate" @click="handleCheckout">{{ $t('Buy Now') }}</button>
      </div>
    </header>
    <div :class="`container ${appStore.language} ${ appStore.isCN ? 'cn' : ''}`">
      <h1 class="title" v-html="$t('UPDF AI : The Most Powerful AI Assistant for Handling PDFs')"></h1>
      <p class="desc">{{ $t('Summarize, translate, explain, rewrite, ideate... Get your PDF work done faster with UPDF AI - your new launchpad for productivity and creativity. Powered by GPT-4.') }}</p>
      <div class="input-message" @click="handleShowLogin">
        <img src="@/assets/images/icon/icon-star-32.svg" alt="" v-svg-inline>
        <p>{{ $t('Ask something') }}</p>
      </div>
      <div class="images-mobile" @click="handleShowLogin">
        <img :src="`/images/login/login-img-${localLanguage}-m.png`" alt="">
      </div>
      <div class="images" @click="handleShowLogin" :class="{ hover: hoverImages }">
        <img class="left" style="--scale: 1.2; --scale-hover: 1.13;" @mouseenter="hoverImages = true" @mouseleave="hoverImages = false" :src="`/images/login/login-img-${localLanguage}-01.png`" alt="">
        <div class="right">
          <img class="top" style="transform-origin: bottom center;" @mouseenter="hoverImages = true" @mouseleave="hoverImages = false" :src="`/images/login/login-img-${localLanguage}-02.png`" alt="">
          <img class="bottom" style="transform-origin: top center;" @mouseenter="hoverImages = true" @mouseleave="hoverImages = false" :src="`/images/login/login-img-${localLanguage}-03.png`" alt="">
          <img class="bottom" style="transform-origin: top center;" @mouseenter="hoverImages = true" @mouseleave="hoverImages = false" :src="`/images/login/login-img-${localLanguage}-04.png`" alt="">
        </div>
      </div>
    </div>
    <footer v-if="appStore.isCN">
      <span class="none-font-family">©</span>{{ $t(' 2024 赛博爱思（上海）软件有限公司 版权所有') }}
      <a href="https://beian.miit.gov.cn/" target="_blank">{{ $t('沪ICP备2021027753号-2') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.privacyPolicy" target="_blank">{{ $t('隐私协议') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.licenseAgreement" target="_blank">{{ $t('许可协议') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.softwareSubscriptionAgreement" target="_blank">{{ $t('订阅协议') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.cookies" target="_blank">{{ $t('Cookies') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.refundPolicy" target="_blank">{{ $t('退款政策') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.policyLzsm" target="_blank">{{ $t('代理许可') }}</a>
    </footer>
    <footer v-else>
      {{ $t('Copyright © 2024 Superace. All rights reserved.') }}
      <a :href="app.websiteUrl.privacyPolicy" target="_blank">{{ $t('Privacy Policy') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.licenseAgreement" target="_blank">{{ $t('Terms and Conditions') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.softwareSubscriptionAgreement" target="_blank">{{ $t('Subscription Agreement') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.cookies" target="_blank">{{ $t('Cookies') }}</a>&nbsp;|&nbsp;
      <a :href="app.websiteUrl.refundPolicy" target="_blank">{{ $t('Refund Policy') }}</a>
    </footer>
  </div>
</template>
<script setup>
import { showLogin } from '@/services/account-service'
import { appStore } from '@/stores'
import app from '@/enums/app'
import config from '@/config';
import { onMounted } from 'vue';
import { ref } from 'vue';
import { onUnmounted } from 'vue';
import { reactive } from 'vue';
const headerBgOpacity = ref(0)
const hoverImages = ref(false)
const handleShowLogin = () => {
  showLogin()
}
const localLanguage = appStore.language
const handleHome = () => {
  window.open(app.websiteUrl.webHome)
}
const handleCheckout =  () => {
  const checkoutUrl = config.getCheckoutUrl()
  window.open(checkoutUrl)
}
const handleScroll = event => {
  headerBgOpacity.value = window.scrollY / 100
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})
onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<style lang="scss" scoped>
  .login-container {
    width: 100%;
    min-height: 100%;
    background: url(@/assets/images/login-bg.svg) top center no-repeat;
    background-size: 100% auto;
    display: flex;
    flex-direction: column;
    header {
      display: flex;
      padding: .16rem;
      box-sizing: border-box;
      justify-content: space-between;
      align-items: center;
      position: fixed;
      left: 0;
      top: 0;
      width: 100%;
      z-index: 1;
      .logo {
        position: relative;
        z-index: 1;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: .16rem;
        font-weight: bold;
        cursor: pointer;
        img {
          width: .32rem;
          margin-right: .06rem;
          border-radius: .07rem;
        }
      }
      .btn-group {
        position: relative;
        z-index: 1;
        button {
          padding: .08rem .24rem;
          border-radius: .08rem;
          font-size: .16rem;
          font-weight: bold;
          &.login {
            background: none;
            margin-right: .12rem;
          }
          &.buy {
            @include backgroundGradient('92.83deg, #2F37FF 0%, #7B4BFF 100%', #2F37FF);
            color: #fff;
          }
        }
      }
      .header-bg {
        position: absolute;
        inset: 0;
        background: #F8F8F8;
      }
    }
    .container {
      padding-top: .8rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      max-width: 90%;
      margin: auto;
      &.zh-HK, &.zh-CN {
        .title {
          max-width: 6.6rem;
        }
        .desc {
          max-width: 4.9rem;
        }
      }
      .title {
        font-size: .32rem;
        line-height: .36rem;
        max-width: 5.6rem;
        text-align: center;
        :deep(span) {
          @include textColorGradient('to right, #B53BFF, #00B8F2', #B53BFF);
        }
      }
      .desc {
        font-size: .16rem;
        margin-top: .12rem;
        text-align: center;
        max-width: 7rem;
        color: #8A8A8A;
        line-height: .2rem;
      }
      .input-message {
        margin-top: .34rem;
        max-width: 6rem;
        width: 100%;
        height: .35rem;
        padding: .08rem;
        display: flex;
        justify-content: start;
        align-items: center;
        border-radius: .12rem;
        font-size: .14rem;
        color: #8A8A8A;
        cursor: pointer;
        position: relative;
        overflow: hidden;
        z-index: 0;
        svg, p {
          position: relative;
          z-index: 2;
        }
        &::before, &::after {
          content: '';
          display: block;
          position: absolute;
          width: 100%;
          height: 100%;
          inset: 0;
          background: #fff;
          z-index: 0;
          border-radius: inherit;
          box-sizing: border-box;
        }
        &::before {
          width: calc(100% - 0.06rem);
          height: calc(100% - 0.06rem);
          border-radius: 0.10rem;
          margin: auto;
          z-index: 1;
        }
        &::after {
          width: 130%;
          padding-top: 130%;
          height: 0;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          @include backgroundGradient('90deg, #A191FF 15%, #77BEFF 85%', #A191FF);
        }
        img {
          width: .32rem;
        }
        &:hover::after {
          animation: inputAnimation 1.5s linear infinite;
        }
      }
      .images {
        display: flex;
        max-width: 6.46rem;
        margin-top: .4rem;
        position: relative;
        z-index: 0;
        .left {
          width: 39.93%;
          margin: auto;
          transform: scale(1.17);
          transform-origin: right center;
        }
        .right {
          flex: 1;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          margin-left: .24rem;
          img {
            max-width: 100%;
          }
          .bottom {
            margin-top: .24rem;
            width: calc(50% - 0.12rem);
          }
        }
        img {
          transition: all .5s;
          cursor: pointer;
        }
        &.hover {
          img {
            transform: scale(var(--scale-hover, 0.99));
            opacity: 0.3;
            &:hover {
              transform: scale(var(--scale, 1.02));
              opacity: 1;
              cursor: url(@/assets/images/cursor-magic.png), auto;
            }
          }
        }
      }
      .images-mobile {
        display: none;
      }
      &.cn {
        .title {
          max-width: unset;
        }
      }
    }
    footer {
      margin-top: auto;
      margin-bottom: .32rem;
      z-index: 2;
      opacity: 0.67;
      text-align: center;
      font-size: 0.12rem;
      font-weight: 400;
      padding: .3rem 2% 0;
      color: #8A8A8A;
      >a {
        text-decoration: none;
        transition: all .5s;
        color: #8A8A8A;
        &:hover {
        opacity: .6;
        }
      }
      .none-font-family {
        font-family: none;
      }
    }
  }
  @media screen and (max-width: 480px) {
    .login-container {
      background-image: url(@/assets/images/login-bg-mobile.svg);
      header {
        .login {
          display: none;
        }
      }
      .container {
        max-width: 80%;
        .title {
          font-size: .28rem;
        }
        .desc {
          font-size: .14rem;
        }
        .images {
          display: none;
        }
        .images-mobile {
          display: block;
          margin-top: .32rem;
          img {
            max-width: 113%;
            transform: translateX(-10%);
          }
        }
      }
    }
  }
  @keyframes inputAnimation {
    from {
      transform: translate(-50%, -50%) rotate(0);
    } to {
      transform: translate(-50%, -50%) rotate(360deg);
    }
  }
</style>