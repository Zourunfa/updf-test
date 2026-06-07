import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Ai',
      component: () => import('@/views/Ai/index.vue'),
      children: [
        {
          path: '/',
          name: 'AiHome',
          component: () => import('@/views/Ai/components/ai-home.vue')
        },
        {
          path: 'file/:id',
          name: 'AiPdf',
          component: () => import('@/views/Ai/components/ai-pdf.vue')
        }
      ]
    },
    {
      path: '/iframe',
      name: 'Iframe',
      component: () => import('@/views/iframe/index.vue'),
      children: [
        {
          path: 'pdf-viewer',
          name: 'IframePdfViewer',
          component: () => import('@/views/iframe/components/pdf-viewer.vue'),
        }
      ]
    },
    {
      path: '/index',
      name: 'Home',
      redirect: '/'
    },
  ]
})

export default router
