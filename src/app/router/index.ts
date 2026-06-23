import { createRouter, createWebHistory } from 'vue-router'
import { dashboardRoutes } from '@/features/dashboard/routes'
import { eventRoutes } from '@/features/events/routes'
import { incidentRoutes } from '@/features/incidents/routes'

/**
 * Router central: únicamente compone las rutas que expone cada feature.
 * Para añadir una feature nueva, importa y agrega su array de rutas aquí.
 */
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...dashboardRoutes,
    ...eventRoutes,
    ...incidentRoutes,
  ],
})

export default router
