import Home from '@/components/pages/Home.vue'
import MyApplications from '@/components/pages/MyApplications.vue'
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Home
    },
    {
      path: '/my-applications',
      component: MyApplications
    }
  ],
})

export default router
