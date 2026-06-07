<template>
  <div class="plan-wrapper" :class="{ vip: isVip, unlimited: isUnlimited }">
    <p class="current-plan">
      <span class="title">{{ $t('Current Plan') }}</span>
      <span class="plan-name">
        <img class="icon-star" v-if="isVip && !isUnlimited" src="@/assets/images/icon/icon-star-16.svg" />
        {{ isVip && isUnlimited ? $t('Unlimited') : (isVip ? $t('Standard') : $t('FREE')) }}
      </span>
    </p>
    <div class="plan-container">
      <div class="plan-used-item pdfs">
        <span class="name">{{ $t('PDF Files') }}</span>
        <div class="used-wrapper">
          <span class="plan-name">{{ isUnlimited ? $t('ai_quantity_Unlimited'): `${lastPlanFileNums} / ${planNums.file_nums}` }}</span>
          <div class="used">
            <img src="@/assets/images/icon/icon-used-progress.svg" v-svg-inline />
            <div class="used-progress" :style="{ width: `${pdfsPercent}%` }">
              <img src="@/assets/images/icon/icon-used-progress.svg" v-svg-inline />
            </div>
          </div>
        </div>
      </div>
      <div class="plan-used-item questions">
        <span class="name">{{ $t('Questions') }}</span>
        <div class="used-wrapper questions">
          <span class="plan-name">{{ isUnlimited ? $t('ai_quantity_Unlimited'): `${lastPlanChatNums} / ${planNums.chat_nums}` }}</span>
          <div class="used">
            <img src="@/assets/images/icon/icon-used-progress.svg" v-svg-inline />
            <div class="used-progress" :style="{ width: `${questionsPercent}%` }">
              <img src="@/assets/images/icon/icon-used-progress.svg" v-svg-inline />
            </div>
          </div>
        </div>
      </div>
      <div class="plan-table">
        <table border="0" cellspacing="0">
          <tr>
            <th>{{ $t('Benefits') }}</th>
            <th>{{ $t('FREE') }}</th>
            <th class="vip">{{ $t('Standard') }}</th>
            <th class="unlimited" v-if="!isCompanyUser">{{ $t('Unlimited') }}</th>
          </tr>
          <tr>
            <td>{{ $t('PDF Files') }}</td>
            <td>{{ planData.free?.file_nums }}</td>
            <td class="vip">{{ planData.pro?.file_nums }}{{ $t('/mo.') }}</td>
            <td class="vip" v-if="!isCompanyUser" :class="{ unlimited: planData.unlimited?.file_nums === -1 }"></td>
          </tr>
          <tr>
            <td>{{ $t('Questions') }}</td>
            <td>{{ planData.free?.chat_nums }}</td>
            <td class="vip">{{ planData.pro?.chat_nums }}{{ $t('/mo.') }}</td>
            <td class="vip" v-if="!isCompanyUser" :class="{ unlimited: planData.unlimited?.file_nums === -1 }"></td>
          </tr>
          <tr>
            <td>{{ $t('PDF Size') }}</td>
            <td>{{ formatFileSize(planData.free?.file_size) }}/PDF</td>
            <td class="vip">{{ formatFileSize(planData.pro?.file_size) }}/PDF</td>
            <td class="vip" v-if="!isCompanyUser">{{ formatFileSize(planData.unlimited?.file_size) }}/PDF</td>
          </tr>
          <tr>
            <td>{{ $t('PDF Pages') }}</td>
            <td>{{ planData.free?.file_pages }}/PDF</td>
            <td class="vip">{{ planData.pro?.file_pages }}/PDF</td>
            <td class="vip" v-if="!isCompanyUser">{{ planData.unlimited?.file_pages }}/PDF</td>
          </tr>
        </table>
      </div>
      <button v-if="showUpgradeBtn" class="bottom-btn btn-upgrade hover-translate" @click="handleUpgrade()">{{ $t('Upgrade') }}</button>
      <button v-else class="bottom-btn hover-translate" @click="handleShowAccount()">{{ $t('View My Account') }}</button>
    </div>
  </div>
</template>

<script setup>
import config from '@/config';
import { formatFileSize } from '@/libs/tools';
import { showAccountCenter } from '@/services/account-service';
import { userStore } from '@/stores';
import { onMounted } from 'vue';
import { computed } from 'vue';

const emits = defineEmits(['on-close'])

const planData = computed(() => userStore.planUsage)
// 是否是vip
const isVip = computed(() => planData.value.ai_vip === 1)
// 是否是无限版
const isUnlimited = computed(() => isVip.value && planData.value.unlimited_ai_vip === 1)
// 已使用量
const planUsage = computed(() => planData.value.usage || {
  file_nums: 0,
  file_pages: 0,
  file_size: 0,
  chat_nums: 0
})
// 是否是企业用户
const isCompanyUser = computed(() => userStore.userInfo?.companyUser || false)
// 当前会员总量
const planNums = computed(() => {
  if (isVip.value && isUnlimited.value) {
    return planData.value?.unlimited
  } else if (isVip.value) {
    return planData.value?.pro
  } else {
    return planData.value?.free || {
      file_nums: 1,
      file_pages: 1,
      file_size: 1,
      chat_nums: 1
    }
  }
})
// 剩余数量，防止剩余数量大于总量
const lastPlanFileNums = computed(() => {
  const last = planNums.value.file_nums - planUsage.value.file_nums
  return last >= 0 ? last : 0
})
const lastPlanChatNums = computed(() => {
  const last = planNums.value.chat_nums - planUsage.value.chat_nums
  return last >= 0 ? last : 0
})
// 文件上传当前使用量百分比(无限版返回0)
const pdfsPercent = computed(() => {
  if (isUnlimited.value) return 1
  return parseInt((planUsage.value.file_nums / (planNums.value.file_nums || 1)) * 100)
})
// 提问数量当前使用量百分比(无限版返回0)
const questionsPercent = computed(() => {
  if (isUnlimited.value) return 1
  return parseInt((planUsage.value.chat_nums / (planNums.value.chat_nums || 1)) * 100)
})
// 是否显示升级按钮（免费版直接显示升级，付费版只要有一个达到最大则显示升级）
const showUpgradeBtn = computed(() => {
  if (!isVip.value) return true
  if (isUnlimited.value) return false
  if (planUsage.value.file_nums >= planNums.value.file_nums || planUsage.value.chat_nums >= planNums.value.chat_nums) return true
  return false
})
// 去升级
const handleUpgrade = () => {
  const checkoutUrl = config.getCheckoutUrl()
  emits('on-close')
  window.open(checkoutUrl)
}
// 显示个人中心
const handleShowAccount = () => {
  showAccountCenter()
  emits('on-close')
}
onMounted(() => {})
</script>

<style scoped lang="scss">
.plan-wrapper {
  background: #353535;
  padding: .04rem;
  box-sizing: border-box;
  border-radius: .08rem;
  box-shadow: 0px 6px 32px 0px #00000033;
  width: max-content;
  &.vip {
    background: linear-gradient(153.25deg, #862DFF 11.54%, #418DFF 99%);
  }
  &.unlimited {
    background: #000 url(@/assets/images/plan-unlimited-bg.png) top left no-repeat;
    background-size: 100%;
    .plan-name {
      @include textColorGradient('90.97deg, #C070FF 0%, #7E83FF 99.17%', #C070FF);
    }
  }
  .current-plan {
    display: flex;
    padding: .11rem .12rem;
    justify-content: space-between;
    align-items: center;
    color: var(--color-white);
    font-size: .12rem;
    font-weight: bold;
    .plan-name {
      font-size: .18rem;
      .icon-star {
        transform: translate(-0.02rem, -0.02rem);
      }
    }
  }
  .plan-container {
    background: var(--color-white);
    border-radius: .04rem;
    box-sizing: border-box;
    padding: .12rem;
    .plan-used-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: .12rem;
      color: var(--color-grey);
      font-weight: normal;
      font-size: .12rem;
      .name {
        color: var(--font-color);
        font-weight: bold;
      }
      .used-wrapper {
        display: flex;
        align-items: center;
        .used {
          position: relative;
          margin-left: .10rem;
          :deep(>svg rect) {
            fill: var(--font-color);
          }
          .used-progress {
            position: absolute;
            left: 0;
            top: 0;
            overflow: hidden;
            :deep(svg rect) {
              fill: #DADADA;
            }
          }
        }
      }
      &.pdfs {
        --font-color: #3EDF9C;
      }
      &.questions {
        --font-color: #36A8E8;
      }
    }
    .plan-table {
      border-radius: .08rem;
      overflow: hidden;
      box-shadow: inset 0 0 0 1px var(--color-table-border);
      table {
        text-wrap: nowrap;
        border-collapse: collapse;
        font-size: .12rem;
        font-weight: bold;
        border-top: 1px solid var(--color-table-border);
        border-left: 1px solid var(--color-table-border);
        th {
          background: var(--color-table-th-bg);
          &.vip {
            background: #EEE5FF;
            color: #8233FF;
          }
          &.unlimited {
            background: linear-gradient(90deg, #BF71FF 0%, #8083FF 100%);
            color: #fff;
          }
        }
        td, th {
          padding: .09rem;
          text-align: center;
          border-collapse: collapse;
          border-right: 1px solid var(--color-table-border);
          border-bottom: 1px solid var(--color-table-border);
          &.vip {
            background: #FAF8FF;
          }
        }
        td {
          font-weight: normal;
          &.unlimited {
            position: relative;
            &::after {
              content: ' ';
              position: absolute;
              inset: 0;
              margin: auto;
              display: inline-block;
              width: .18rem;
              height: .12rem;
              background: url(@/assets/images/icon/icon-unlimited-18.svg) center no-repeat;
              background-size: 100%;
            }
          }
        }
      }
    }
    .bottom-btn {
      width: 100%;
      height: .4rem;
      border-radius: .08rem;
      font-size: .14rem;
      color: var(--color-grey-light);
      margin-top: .16rem;
      border-radius: .08rem;
      background: var(--color-prompt-bg);
      &.btn-upgrade {
        background: linear-gradient(95.07deg, #AE72FF 2.85%, #868EFF 95.92%);
        color: #fff;
      }
    }
  }
}
@media screen and (max-width: 480px) {
  .plan-wrapper {
    max-width: 90vw;
    .plan-container {
      .plan-table {
        table {
          text-wrap: wrap;
          max-width: 100%;
          word-break: break-all;
        }
      }
    }
  }
}
</style>
