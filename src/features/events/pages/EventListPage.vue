<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import DataTable, { type DataTablePageEvent } from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'

import AppLayout from '@/shared/components/AppLayout.vue'
import EventFilters from '../components/EventFilters.vue'
import EventFormDialog from '../components/EventFormDialog.vue'
import GenerateIncidentDialog from '../components/GenerateIncidentDialog.vue'
import { useEvents } from '../composables/useEvents'
import { eventsToIncidentDrafts } from '../utils/eventToIncident'
import { useIncidents } from '@/features/incidents/composables/useIncidents'
import type { CreateIncidentFromEventPayload } from '@/features/incidents/services/incident.service'
import {
  applicationOptions,
  eventTypeOptions,
  labelOf,
  severityTag,
} from '@/shared/constants/options'
import type { QueryParams } from '@/shared/api/http'
import type { OpsEvent } from '@/shared/types'
import type { CreateEventPayload } from '../services/event.service'

const router = useRouter()
const toast = useToast()
const { events, meta, loading, fetchEvents, createEvent } = useEvents()
const { createIncident, createIncidentFromEvent } = useIncidents()

/** Filas marcadas con el checkbox de selección múltiple. */
const selected = ref<OpsEvent[]>([])
const generating = ref(false)

/** Estado del diálogo de "Generar incidente" por fila. */
const showIncidentDialog = ref(false)
const incidentEvent = ref<OpsEvent | null>(null)
const generatingIncident = ref(false)

/** Abre el modal de generación de incidente para el evento de la fila. */
function openIncidentDialog(event: OpsEvent) {
  incidentEvent.value = event
  showIncidentDialog.value = true
}

/** Invoca el API de incidentes con el payload (incluye `idEvent`). */
async function handleGenerateIncident(payload: CreateIncidentFromEventPayload) {
  generatingIncident.value = true
  try {
    const incident = await createIncidentFromEvent(payload)
    toast.add({ severity: 'success', summary: `Incidente ${incident.id} generado`, life: 3000 })
    showIncidentDialog.value = false
    incidentEvent.value = null
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'No se pudo generar el incidente'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 4000 })
  } finally {
    generatingIncident.value = false
  }
}

/** Estado del diálogo de creación de evento. */
const showCreateDialog = ref(false)
const creating = ref(false)

/** Crea un evento desde el diálogo y recarga el listado. */
async function handleCreate(payload: CreateEventPayload) {
  creating.value = true
  try {
    const event = await createEvent(payload)
    toast.add({ severity: 'success', summary: `Evento ${event.id} creado`, life: 3000 })
    showCreateDialog.value = false
    load()
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'No se pudo crear el evento'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 4000 })
  } finally {
    creating.value = false
  }
}

/** Paginación (1-based para la API) + filtros activos del listado. */
const pagination = reactive({ page: 1, limit: 20 })
const filters = ref<QueryParams>({})

/** Recarga el listado con la paginación y los filtros vigentes. */
function load() {
  fetchEvents({ page: pagination.page, limit: pagination.limit, ...filters.value })
}

/** Cambio de página/tamaño del paginador (PrimeVue usa page 0-based). */
function onPage(event: DataTablePageEvent) {
  pagination.page = event.page + 1
  pagination.limit = event.rows
  load()
}

/** Aplica nuevos filtros, volviendo a la primera página. */
function applyFilters(params: QueryParams) {
  filters.value = params
  pagination.page = 1
  load()
}

/** Limpia los filtros y recarga desde la primera página. */
function clearFilters() {
  filters.value = {}
  pagination.page = 1
  load()
}

onMounted(load)

/** Crea un incidente por cada evento seleccionado y navega al listado. */
async function generateIncidents() {
  if (selected.value.length === 0) {
    toast.add({ severity: 'warn', summary: 'Selecciona al menos un evento', life: 3000 })
    return
  }

  generating.value = true
  try {
    const drafts = eventsToIncidentDrafts(selected.value)
    await Promise.all(drafts.map(createIncident))
    toast.add({
      severity: 'success',
      summary: `${drafts.length} incidente(s) generado(s)`,
      life: 3000,
    })
    selected.value = []
    router.push({ name: 'incidents' })
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'No se pudieron generar los incidentes'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 4000 })
  } finally {
    generating.value = false
  }
}
</script>

<template>
  <AppLayout>
    <div class="events">
      <header class="events__header">
        <h1>Eventos</h1>
        <Button label="Crear evento" icon="pi pi-plus" @click="showCreateDialog = true" />
      </header>

      <EventFilters @apply="applyFilters" @clear="clearFilters" />

      <DataTable
        v-model:selection="selected"
        :value="events"
        :loading="loading"
        dataKey="id"
        stripedRows
        lazy
        paginator
        :rows="pagination.limit"
        :first="(pagination.page - 1) * pagination.limit"
        :totalRecords="meta?.total ?? 0"
        :rowsPerPageOptions="[10, 20, 50]"
        @page="onPage"
      >
        <Column selectionMode="multiple" headerStyle="width: 3rem" />
        <Column header="Aplicación origen">
          <template #body="{ data }: { data: OpsEvent }">
            {{ labelOf(applicationOptions, data.sourceApp) }}
          </template>
        </Column>
        <Column header="Tipo evento">
          <template #body="{ data }: { data: OpsEvent }">
            {{ labelOf(eventTypeOptions, data.type) }}
          </template>
        </Column>
        <Column header="Severidad">
          <template #body="{ data }: { data: OpsEvent }">
            <Tag :value="data.severity" :severity="severityTag[data.severity]" />
          </template>
        </Column>
        <Column header="Fecha">
          <template #body="{ data }: { data: OpsEvent }">
            {{ new Date(data.occurredAt).toLocaleString() }}
          </template>
        </Column>
        <Column field="traceId" header="ID Trazabilidad" />
        <Column header="Acciones" headerStyle="width: 12rem">
          <template #body="{ data }: { data: OpsEvent }">
            <Button
              label="Generar incidente"
              icon="pi pi-flag"
              size="small"
              outlined
              @click="openIncidentDialog(data)"
            />
          </template>
        </Column>
      </DataTable>

      <div class="events__footer">
        <Button
          label="Generar incidentes"
          icon="pi pi-flag"
          severity="secondary"
          outlined
          :disabled="selected.length === 0"
          :loading="generating"
          @click="generateIncidents"
        />
      </div>

      <EventFormDialog
        v-model:visible="showCreateDialog"
        :saving="creating"
        @submit="handleCreate"
      />

      <GenerateIncidentDialog
        v-model:visible="showIncidentDialog"
        :event="incidentEvent"
        :saving="generatingIncident"
        @submit="handleGenerateIncident"
      />
    </div>
  </AppLayout>
</template>

<style scoped>
.events__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}
.events__header h1 {
  margin: 0;
  font-size: 1.5rem;
}
.events__footer {
  margin-top: 1rem;
}
</style>
