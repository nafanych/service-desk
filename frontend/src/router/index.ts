import Home from '@/components/pages/Home.vue'
import CreateApplication from '@/components/pages/CreateApplication.vue'
import Application from '@/components/pages/Application.vue'
import { useAccountStore } from '@/stores/accountStore'
import { authService } from '@/services/auth'
import MyApplications from '@/components/pages/MyApplications.vue'
import { createRouter, createWebHistory } from 'vue-router'
import Auth from '@/components/pages/Auth.vue'
import Administration from '@/components/pages/Administration.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: Home
    },
    {
      path: '/my-applications',
      component: MyApplications,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-applications/create',
      component: CreateApplication,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-applications/:id(\\d+)',
      component: Application,
      meta: { requiresAuth: true }
    },
    {
      path: '/queue',
      component: MyApplications,
      props: { queue: true },
      meta: { requiresAuth: true, moderation: true }
    },
    {
      path: '/queue/:id(\\d+)',
      component: Application,
      props: { queue: true },
      meta: { requiresAuth: true, moderation: true }
    },
    {
      path: '/queue/:id(\\d+)/edit',
      component: CreateApplication,
      meta: { requiresAuth: true, moderation: true }
    },
    {
      path: '/admin/users',
      component: Administration,
      meta: { requiresAuth: true, admin: true }
    },
    {
      path: '/admin/activity',
      component: Administration,
      props: { journal: true },
      meta: { requiresAuth: true, admin: true }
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

router.beforeEach(async to => {
  const accountStore = useAccountStore()

  if (accountStore.accountData === undefined) {
    try {
      const result = await authService.getSession()
      accountStore.accountData = result.data.account
    } catch (error) {
      console.error('не удалось проверить токен', error)
    }
  }

  if (to.meta.requiresAuth && !accountStore.accountData) {
    return { path: '/login', query: { redirect: to.path } }
  }

  if (to.meta.moderation && !accountStore.canModerate) {
    return '/my-applications'
  }

  if (to.meta.admin && accountStore.accountData?.role !== 'admin') {
    return '/my-applications'
  }
})

export default router
