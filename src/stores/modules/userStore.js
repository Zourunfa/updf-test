import { defineStore } from 'pinia'
import { computed, reactive, ref } from 'vue'

export const useUserStore = defineStore('user', () => {
  const token = ref('')
  const isLogin = computed(() => token.value !== '')
  const uid = ref(0)
  const companyId = ref(0)
  const userInfo = ref(null)
  // plan 使用量
  const planUsage = reactive({
    ai_vip: 0, // 是否是ai会员
    unlimited_ai_vip: 0, // 是否是ai无限版会员
  })
  return {
    token,
    isLogin,
    uid,
    companyId,
    userInfo,
    planUsage,
  }
})