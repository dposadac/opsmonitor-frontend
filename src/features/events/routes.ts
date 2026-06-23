import type { RouteRecordRaw } from 'vue-router'

export const eventRoutes: RouteRecordRaw[] = [
  {
    path: '/eventos',
    name: 'events',
    component: () => import('./pages/EventListPage.vue'),
  },
  {
    path: '/eventos/crear',
    name: 'create-event',
    component: () => import('./pages/CreateEventPage.vue'),
  },
]
