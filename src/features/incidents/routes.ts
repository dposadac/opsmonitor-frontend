import type { RouteRecordRaw } from 'vue-router'

export const incidentRoutes: RouteRecordRaw[] = [
  {
    path: '/incidentes',
    name: 'incidents',
    component: () => import('./pages/IncidentListPage.vue'),
  },
  {
    path: '/incidentes/crear',
    name: 'create-incident',
    component: () => import('./pages/CreateIncidentPage.vue'),
  },
]
