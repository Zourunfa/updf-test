import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import { terser } from 'rollup-plugin-terser'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const config = loadEnv(mode, './')
  const isTest = mode !== 'prod'
  console.log(isTest, mode)
  // 本地测试跨域代理配置
  const proxy = {}
  
  proxy[config.VITE_API_PROXY_PATH] = {
    target: config.VITE_API_PREFIX,
    changeOrigin: true,
    secure: true,
    rewrite: path => {
      console.log(path.replace(new RegExp(`^\\${config.VITE_API_PROXY_PATH}`), ''), config.VITE_API_PREFIX)
      return path.replace(new RegExp(`^\\${config.VITE_API_PROXY_PATH}`), '')
    },
  }
  return {
    build: {
      minify: 'terser',
      sourcemap: isTest, // 只在测试或开发环境启用sourcemap，方便排查问题
      assetsInlineLimit: 0, // 禁止打包时小图片以base64方式引入(主要是本项目svg图片使用了vue-svg-inline-plugin插件)
      terserOptions: {
        compress: { // 生产环境打包删除console debugger等
          drop_console: !isTest,
          drop_debugger: !isTest
        }
      },
      rollupOptions: {
        plugins: [
          terser({
            format: { // 生产环境打包移除注释
              comments: !isTest,
            }
          })
        ]
      }
    },
    server: {
      host: '0.0.0.0',
      proxy,
      port: 3003,
    },
    plugins: [
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver()],
      }),
      Components({
        resolvers: [ElementPlusResolver()],
      })
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    css: {
      preprocessorOptions: {
        scss: {
          // 引入全局mixin变量
          additionalData: `@use "@/assets/styles/element-plus.scss" as *; @import "@/assets/styles/mixin.scss";`,
        }
      }
    }
  }
})
