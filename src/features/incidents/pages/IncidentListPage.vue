<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import Button from 'primevue/button'

import AppLayout from '@/shared/components/AppLayout.vue'
import { useIncidents } from '../composables/useIncidents'
import {
  applicationOptions,
  labelOf,
  severityTag,
  statusOptions,
  statusTag,
} from '@/shared/constants/options'
import type { Incident } from '@/shared/types'

const router = useRouter()
const { incidents, loading, fetchIncidents } = useIncidents()

onMounted(fetchIncidents)
</script>

<template>
  <AppLayout>
    <div class="incidents">
      <header class="incidents__header">
        <h1>Incidentes</h1>
        <Button label="Crear incidente" icon="pi pi-plus" @click="router.push({ name: 'create-incident' })" />
      </header>

      <DataTable
        :value="incidents"
        :loading="loading"
        dataKey="id"
        stripedRows
        paginator
        :rows="10"
      >
        <Column field="id" header="ID" headerStyle="width: 7rem" />
        <Column field="title" header="Título" />
        <Column header="Aplicación afectada">
          <template #body="{ data }: { data: Incident }">
            {{ labelOf(applicationOptions, data.affectedApp) }}
          </template>
        </Column>
        <Column header="Severidad">
          <template #body="{ data }: { data: Incident }">
            <Tag :value="data.severity" :severity="severityTag[data.severity]" />
          </template>
        </Column>
        <Column header="Estado">
          <template #body="{ data }: { data: Incident }">
            <Tag :value="labelOf(statusOptions, data.status)" :severity="statusTag[data.status]" />
          </template>
        </Column>
        <Column field="assignee" header="Responsable" />
      </DataTable>
    </div>
  </AppLayout>
</template>

<style scoped>
.incidents__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
}
.incidents__header h1 {
  margin: 0;
  font-size: 1.5rem;
}
</style>
