import './assets/main.css'
import './styles/index.css'
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import VueApexCharts from 'vue3-apexcharts'
import pinia from './piniaTest.js'

import VueGoogleMaps from '@fawmi/vue-google-maps'
import { apiBaseUrl, apiUrl } from './utils/api'


const app = createApp(App)


app.use(router)
app.use(pinia)
app.use(VueApexCharts)
app.use(VueGoogleMaps, {
  load: {
    key: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries: "places"
  },
})

app.config.globalProperties.$api = {
  baseURL: apiBaseUrl,
  async getInfluencerGuide() {
    const response = await fetch(apiUrl('/api/influencer-guide'))
    return response.json()
  },
  async getBestPractices() {
    const response = await fetch(apiUrl('/api/best-practices'))
    return response.json()
  }
}

app.mount('#app')
