<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AppLayout from '@/shared/components/AppLayout.vue'
import StatCard from '@/shared/components/StatCard.vue'
import EventsTable from '../components/EventsTable.vue'
import DashboardFilters, {
  type DashboardFilterValues,
} from '../components/DashboardFilters.vue'
import { useIncidents } from '@/features/incidents/composables/useIncidents'
import { useEvents } from '@/features/events/composables/useEvents'

/** Page: orquesta las métricas y la tabla del dashboard. */
const { openCount, resolvedCount, fetchIncidents } = useIncidents()
const { events, loading, fetchEvents } = useEvents()

/** Filtros aplicados (null = sin filtrar). */
const filters = ref<DashboardFilterValues | null>(null)

/** Eventos visibles según los filtros activos. El estado no aplica a eventos. */
const filteredEvents = computed(() => {
  const f = filters.value
  if (!f) return events.value

  return events.value.filter((event) => {
    if (f.app && event.sourceApp !== f.app) return false
    if (f.severity && event.severity !== f.severity) return false
    if (f.date && !isSameDay(event.occurredAt, f.date)) return false
    return true
  })
})

function isSameDay(a: Date, b: Date): boolean {
  const da = new Date(a)
  return (
    da.getFullYear() === b.getFullYear() &&
    da.getMonth() === b.getMonth() &&
    da.getDate() === b.getDate()
  )
}

onMounted(() => {
  fetchIncidents()
  fetchEvents()
})
</script>

<template>
  <AppLayout>
    <header class="dashboard__header">
      <h1>Panel de monitoreo operativo</h1>
    </header>

    <DashboardFilters @apply="filters = $event" @clear="filters = null" />

    <section class="dashboard__stats">
      <StatCard
        title="Total incidentes abiertos"
        :value="openCount"
        icon="pi pi-exclamation-triangle"
      />
      <StatCard
        title="Total incidentes resueltos"
        :value="resolvedCount"
        icon="pi pi-check-circle"
      />
    </section>

    <section>
      <EventsTable :events="filteredEvents" :loading="loading" />
    </section>
  </AppLayout>
</template>

<style scoped>
.dashboard__header {
  border: 1px solid var(--p-content-border-color, #dfe1e6);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}
.dashboard__header h1 {
  margin: 0;
  font-size: 1.5rem;
}
.dashboard__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}
</style>
