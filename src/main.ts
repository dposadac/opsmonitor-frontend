import { createApp } from 'vue'

import App from './App.vue'
import router from './app/router'
import { installPrimeVue } from './shared/plugins/primevue'

import './shared/styles/main.css'

const app = createApp(App)

app.use(router)
installPrimeVue(app)

app.mount('#app')
