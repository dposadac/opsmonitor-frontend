<script setup lang="ts">
import { useRouter } from 'vue-router'
import Menubar from 'primevue/menubar'
import type { MenuItem } from 'primevue/menuitem'

/**
 * Layout transversal de la aplicación: barra de navegación + slot de contenido.
 * Las páginas de cada feature se renderizan dentro del <slot />.
 */
const router = useRouter()

const items: MenuItem[] = [
  { label: 'Dashboard', icon: 'pi pi-home', command: () => router.push('/') },
]
</script>

<template>
  <div class="app-layout">
    <Menubar :model="items">
      <template #start>
        <span class="app-layout__brand">OpsMonitor</span>
      </template>
    </Menubar>

    <main class="app-layout__content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app-layout__brand {
  font-weight: 700;
  margin-right: 1rem;
}
.app-layout__content {
  padding: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}
</style>
