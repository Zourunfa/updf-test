<template>
  <div class="dialog-wrapper">
    <div class="title">
      UPDF AI
      <button class="hover-translate" @click="handleClose"><img src="@/assets/images/icon/icon-close-prompt-24.svg" /></button>
    </div>
    <div class="tip" :style="{ width: `${planWrapperWidth}` }">
      <img class="emoji" src="@/assets/images/icon/icon-emoji-han.png" />
      <p v-if="props.exceedType === planExceedTypeEnums.chat_num" class="desc">{{ $t('Sorry, you have exceeded the maximum number of conversations, please refer to the Benefits panel.') }}</p>
      <p v-else-if="props.exceedType === planExceedTypeEnums.file_num" class="desc">{{ $t('Sorry, you have exceeded the maximum number of files allowed to be uploaded, please check the Benefits panel.') }}</p>
      <p v-else-if="props.exceedType === planExceedTypeEnums.file_size" class="desc">{{ $t('Sorry, you have exceeded the maximum size of file allowed to be uploaded, please check the Benefits panel.') }}</p>
      <p v-else-if="props.exceedType === planExceedTypeEnums.file_page" class="desc">{{ $t('Sorry, you have exceeded the maximum number of pages allowed to be uploaded, please check the Benefits panel.') }}</p>
    </div>
    <Plan />
  </div>
  
</template>
<script setup>
import Plan from '@/components/user/plan.vue'
import { planExceedTypeEnums } from '@/enums/base';
import { appStore } from '@/stores';
import { nextTick, watch, onMounted, ref } from 'vue';

const props = defineProps({
  exceedType: { // 超出类型：chat_num, file_num，file_size, file_page
    type: String,
    default: 'chat_num'
  }
})

const refPlan = ref(null)

const planWrapperWidth = ref('0')

const emits = defineEmits(['on-close'])
const handleClose = () => {
  appStore.planExceedVisibility = false
  emits('on-close')
}
const setPlanWrapperWidth = () => {
  nextTick(() => {
    const clientWidth = document.querySelector('.dialog-wrapper .plan-wrapper')?.clientWidth || 324
    if (clientWidth) planWrapperWidth.value =  clientWidth + 'px'
  })
}
onMounted(() => {
  setPlanWrapperWidth()
})
</script>

<style lang="scss" scoped>
.dialog-wrapper {
  box-sizing: border-box;
  padding: .16rem;
  background: var(--color-prompt-bg);
  border-radius: .12rem;
  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: bold;
    font-size: .16rem;
    color: var(--color-black-dark);
    button {
      background: none;
    }
  }
  .tip {
    display: flex;
    padding: .12rem .16rem;
    color: var(--color-white);
    background: linear-gradient(272.68deg, #445B99 0.5%, #785799 100%);
    border-radius: .08rem;
    margin: .12rem 0 .16rem;
    font-size: .14rem;
    box-sizing: border-box;
    .emoji {
      width: .2rem;
      height: .2rem;
      margin-right: .08rem;
    }
  }
}
</style>