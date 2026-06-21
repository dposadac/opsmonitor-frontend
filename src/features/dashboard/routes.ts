import type { RouteRecordRaw } from 'vue-router'

/**
 * Rutas propias de la feature. El router central solo las agrega (DRY):
 * cada feature declara y mantiene sus propias rutas aquí.
 */
export const dashboardRoutes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'dashboard',
    component: () => import('./pages/DashboardPage.vue'),
  },
]
