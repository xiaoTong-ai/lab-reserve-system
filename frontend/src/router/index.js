import { createRouter, createWebHistory } from 'vue-router'
import DemoView from '../views/DemoView.vue'
import LabListView from '../views/LabListView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', component: DemoView },
    { path: '/labs', component: LabListView }
  ]
})

export default router
