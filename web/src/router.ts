import { createRouter, createWebHistory } from 'vue-router'
import { pb } from './lib/pb'
import LoginView from './views/LoginView.vue'
import LinkLoginView from './views/LinkLoginView.vue'
import HomeView from './views/HomeView.vue'

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
    { path: '/auth/link', name: 'link', component: LinkLoginView, meta: { public: true } },
    { path: '/', name: 'home', component: HomeView },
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
    return { name: 'home' }
  }
})
