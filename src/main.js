import './assets/styles/main.scss'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import i18n from './locale'
import VueSvgInlinePlugin from 'vue-svg-inline-plugin'
import functionComponent from '@/components/common/functions/index'

import 'element-plus/dist/index.css'

import App from './App.vue'
import router from './router'
import directives from './directives'
import { appInit } from './services/init-service'
import mitt from 'mitt'

const Mitt = mitt()

const app = createApp(App).use(i18n)

// 全局变量使用方式
// const { $t } = getCurrentInstance().proxy
// console.log($t('test'))
const { t, locale } = i18n.global
app.config.globalProperties.$t = t
// locale 用来切换语言，locale.value = 'en-US'
app.config.globalProperties.locale = locale
app.config.globalProperties.$bus = Mitt

app.use(router)
app.use(createPinia())
app.use(VueSvgInlinePlugin)
app.use(directives)
// app.use(accountSdkInit)
app.use(appInit)
app.use(functionComponent)
app.mount('#app')
