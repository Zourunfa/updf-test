<template>
  <button class="plan-btn" :class="{ normal: !isVip, unlimited: isUnlimited, vip: isVip && !isUnlimited }">
    <template v-if="isUnlimited">
      <img src="@/assets/images/icon/icon-unlimited-18.svg" />
    </template>
    <template v-else-if="isVip && !isUnlimited">
      <img src="@/assets/images/icon/icon-file-num.png" />{{ lastPlanFileNums }}
      <span class="line"></span>
      <img src="@/assets/images/icon/icon-chat-num.png" />{{ lastPlanChatNums }}
    </template>
    <template v-else>{{ $t('Upgrade') }}</template>
  </button>
</template>

<script setup>
import { computed } from 'vue';
import { userStore } from '@/stores'
import { onMounted } from 'vue';
// 是否是vip
const isVip = computed(() => userStore.planUsage?.ai_vip === 1)
// 是否是无限版
const isUnlimited = computed(() => isVip.value && userStore.planUsage?.unlimited_ai_vip === 1)
// 剩余数量，防止剩余数量大于总量
const lastPlanFileNums = computed(() => {
  const last = userStore.planUsage.pro.file_nums - userStore.planUsage.usage.file_nums
  return last >= 0 ? last : 0
})
const lastPlanChatNums = computed(() => {
  const last = userStore.planUsage.pro.chat_nums - userStore.planUsage.usage.chat_nums
  return last >= 0 ? last : 0
})
onMounted(() => {
})
</script>

<style scoped lang="scss">
.plan-btn {
  height: auto;
  margin-left: auto;
  font-size: .12rem;
  color: var(--color-purple);
  padding: .04rem .08rem;
  border: 1px solid var(--color-purple);
  border-radius: .06rem;
  background: transparent;
  cursor: pointer;
  transition: all 0.3s;
  .line {
    display: block;
    width: .01rem;
    height: .2rem;
    margin: 0 .08rem;
    background: rgba($color: #000000, $alpha: 0.06);
  }
  &.unlimited {
    font-size: 0;
    padding: .06rem .08rem;
    :deep(svg) {
      width: .16rem;
      path {
        stroke: #8083FF;
      }
    } 
  }
  &.vip {
    display: flex;
    justify-content: center;
    align-items: center;
    border-color: #DADADA;
    background-color: #F0F0F0;
    color: #8A8A8A;
    &:hover {
      background-color: #F0EAFF;
    }
    &:active {
      background-color: #E1D6FF;
      color: #9874FF;
    }
    img {
      width: .2rem;
      margin-right: .04rem;
    }
  }
  &.normal, &.unlimited {
    &:hover {
      color: var(--color-white);
      @include backgroundGradient('95.07deg, #A360FF 2.85%, #8886FF 95.92%', #A360FF);
      &.unlimited {
        :deep(svg) {
          path {
            stroke: var(--color-white);
          }
        }
      }
    }
  }
}
</style>
