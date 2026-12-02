import { createRouter, createWebHistory } from 'vue-router'
import { pb } from './lib/pb'
import LoginView from './views/LoginView.vue'
import NotizenView from './features/notizen/NotizenView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
    { path: '/', redirect: '/notizen' },
    { path: '/notizen', name: 'notizen', component: NotizenView },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

// Alle Seiten ausser den öffentlichen verlangen ein Login.
router.beforeEach((to) => {
  const loggedIn = pb.authStore.isValid
  if (!to.meta.public && !loggedIn) {
    return { name: 'login', query: to.fullPath !== '/' ? { redirect: to.fullPath } : {} }
  }
  if (to.name === 'login' && loggedIn) {
    return '/'
  }
})
