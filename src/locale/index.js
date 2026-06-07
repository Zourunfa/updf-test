import { createI18n } from "vue-i18n"
import zhCN from "./lang/zh-CN"
import enUS from "./lang/en-US"
import jaJP from "./lang/ja-JP"
import deDE from "./lang/de-DE"
import esES from "./lang/es-ES"
import frFR from "./lang/fr-FR"
import itIT from "./lang/it-IT"
import koKR from "./lang/ko-KR"
import ptBR from "./lang/pt-BR"
import zhHK from "./lang/zh-HK"
import nlNL from "./lang/nl-NL"
import ruRU from "./lang/ru-RU"

const i18n = createI18n({
  legacy: false, // 让 setup 函数可以通过 t 访问
  globalInjection: true, // 让 template 可以像 vue2 那样使用 $t 来访问
  locale: localStorage.getItem('language') || 'en-US',
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS,
    'ja-JP': jaJP,
    'de-DE': deDE,
    'es-ES': esES,
    'fr-FR': frFR,
    'it-IT': itIT,
    'ko-KR': koKR,
    'pt-BR': ptBR,
    'zh-HK': zhHK,
    'nl-NL': nlNL,
    'ru-RU': ruRU,
  }
})

export default i18n
