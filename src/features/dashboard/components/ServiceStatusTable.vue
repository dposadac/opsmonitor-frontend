<script setup lang="ts">
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { statusSeverity, type ServiceStatus } from '../types'

/** Componente propio de la feature: tabla de estado de servicios. */
defineProps<{
  services: ServiceStatus[]
  loading?: boolean
}>()
</script>

<template>
  <DataTable :value="services" :loading="loading" dataKey="id" stripedRows>
    <Column field="name" header="Servicio" />
    <Column header="Estado">
      <template #body="{ data }: { data: ServiceStatus }">
        <Tag :value="data.status" :severity="statusSeverity[data.status]" />
      </template>
    </Column>
    <Column field="latencyMs" header="Latencia (ms)" />
  </DataTable>
</template>
