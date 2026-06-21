import { createRouter, createWebHistory } from 'vue-router'
import { dashboardRoutes } from '@/features/dashboard/routes'

/**
 * Router central: únicamente compone las rutas que expone cada feature.
 * Para añadir una feature nueva, importa y agrega su array de rutas aquí.
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...dashboardRoutes,
  ],
})

export default router
