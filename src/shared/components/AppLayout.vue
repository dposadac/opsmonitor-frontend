<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Button from 'primevue/button'

/**
 * Layout transversal: barra superior + sidebar vertical colapsable.
 * El sidebar se oculta/muestra con el botón hamburguesa.
 */
interface NavItem {
  label: string
  icon: string
  path: string
}

const router = useRouter()
const route = useRoute()

const collapsed = ref(false)

const items: NavItem[] = [
  { label: 'Dashboard', icon: 'pi pi-home', path: '/' },
  { label: 'Eventos', icon: 'pi pi-bolt', path: '/eventos' },
]

function isActive(path: string): boolean {
  return route.path === path
}
</script>

<template>
  <div class="app-layout" :class="{ 'app-layout--collapsed': collapsed }">
    <header class="app-layout__topbar">
      <Button
        text
        rounded
        icon="pi pi-bars"
        aria-label="Mostrar/ocultar menú"
        @click="collapsed = !collapsed"
      />
      <span class="app-layout__brand">OpsMonitor</span>
    </header>

    <aside class="app-layout__sidebar">
      <nav>
        <button
          v-for="item in items"
          :key="item.path"
          type="button"
          class="nav-item"
          :class="{ 'nav-item--active': isActive(item.path) }"
          @click="router.push(item.path)"
        >
          <i :class="item.icon" class="nav-item__icon" />
          <span class="nav-item__label">{{ item.label }}</span>
        </button>
      </nav>
    </aside>

    <main class="app-layout__content">
      <slot />
    </main>
  </div>
</template>

<style scoped>
.app-layout {
  --sidebar-width: 240px;
  display: grid;
  grid-template-columns: var(--sidebar-width) 1fr;
  grid-template-rows: 56px 1fr;
  grid-template-areas:
    'topbar topbar'
    'sidebar content';
  min-height: 100vh;
  transition: grid-template-columns 0.2s ease;
}
.app-layout--collapsed {
  --sidebar-width: 0px;
}

.app-layout__topbar {
  grid-area: topbar;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0 1rem;
  border-bottom: 1px solid var(--p-content-border-color, #dfe1e6);
  background: var(--p-content-background, #fff);
}
.app-layout__brand {
  font-weight: 700;
}

.app-layout__sidebar {
  grid-area: sidebar;
  overflow: hidden;
  border-right: 1px solid var(--p-content-border-color, #dfe1e6);
  background: var(--p-content-background, #fff);
}
.app-layout__sidebar nav {
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  gap: 0.25rem;
  width: 240px;
}

.app-layout__content {
  grid-area: content;
  padding: 1.5rem;
  overflow: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0.85rem;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--p-text-color, #1a1a1a);
  font-size: 0.95rem;
  cursor: pointer;
  text-align: left;
  white-space: nowrap;
  transition: background 0.15s ease;
}
.nav-item:hover {
  background: var(--p-content-hover-background, #f1f5f9);
}
.nav-item--active {
  background: var(--p-highlight-background, #e0f2fe);
  color: var(--p-highlight-color, #0369a1);
  font-weight: 600;
}
.nav-item__icon {
  font-size: 1.05rem;
}
</style>
