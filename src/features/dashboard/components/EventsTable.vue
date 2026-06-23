<script setup lang="ts">
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Tag from 'primevue/tag'
import { applicationOptions, labelOf, severityTag } from '@/shared/constants/options'
import type { OpsEvent } from '@/shared/types'

/** Tabla de eventos del dashboard: evento App / severidad / IdAlerta. */
defineProps<{
  events: readonly OpsEvent[]
  loading?: boolean
}>()
</script>

<template>
  <DataTable :value="events" :loading="loading" dataKey="id" stripedRows paginator :rows="5">
    <Column header="evento App">
      <template #body="{ data }: { data: OpsEvent }">
        {{ labelOf(applicationOptions, data.sourceApp) }}
      </template>
    </Column>
    <Column header="Eventos por severidad">
      <template #body="{ data }: { data: OpsEvent }">
        <Tag :value="data.severity" :severity="severityTag[data.severity]" />
      </template>
    </Column>
    <Column field="traceId" header="IdAlerta" />
  </DataTable>
</template>
