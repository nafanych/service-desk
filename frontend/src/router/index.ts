import Home from '@/components/pages/Home.vue'
import Login from '@/components/pages/Auth.vue'
import MyApplications from '@/components/pages/MyApplications.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Auth from '@/components/pages/Auth.vue'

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
    },
    {
      path: '/login',
      component: Auth,
      props: { mode: 'login' },
      meta: { hideHeader: true }
    },
    {
      path: '/register',
      component: Auth,
      props: { mode: 'register' },
      meta: { hideHeader: true }
    }
  ],
})

export default router
