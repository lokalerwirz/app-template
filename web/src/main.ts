import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import { refreshAuth } from './lib/auth'
import './style.css'

// Erst Login-Status prüfen, dann App starten.
refreshAuth().finally(() => {
  createApp(App).use(router).mount('#app')
})
