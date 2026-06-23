<script setup lang="ts">
import { reactive } from 'vue'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'
import FormField from '@/shared/components/FormField.vue'
import {
  applicationOptions,
  severityOptions,
  statusOptions,
} from '@/shared/constants/options'
import type { BusinessSeverity, IncidentStatus } from '@/shared/types'

/** Valores de filtro del dashboard. */
export interface DashboardFilterValues {
  app: string
  date: Date | null
  status: IncidentStatus | ''
  severity: BusinessSeverity | ''
}

const emit = defineEmits<{
  apply: [values: DashboardFilterValues]
  clear: []
}>()

/** Estado local del formulario de filtros. */
const form = reactive<DashboardFilterValues>({
  app: '',
  date: null,
  status: '',
  severity: '',
})

function clear() {
  form.app = ''
  form.date = null
  form.status = ''
  form.severity = ''
  emit('clear')
}

function apply() {
  emit('apply', { ...form })
}
</script>

<template>
  <section class="dashboard-filters">
    <div class="dashboard-filters__grid">
      <FormField label="App">
        <Select
          v-model="form.app"
          :options="applicationOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Todas"
          showClear
          fluid
        />
      </FormField>

      <FormField label="Fecha">
        <DatePicker
          v-model="form.date"
          dateFormat="dd/mm/yy"
          placeholder="Cualquiera"
          showIcon
          showButtonBar
          fluid
        />
      </FormField>

      <FormField label="Estado">
        <Select
          v-model="form.status"
          :options="statusOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Todos"
          showClear
          fluid
        />
      </FormField>

      <FormField label="Severidad">
        <Select
          v-model="form.severity"
          :options="severityOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Todas"
          showClear
          fluid
        />
      </FormField>
    </div>

    <div class="dashboard-filters__actions">
      <Button label="Limpiar campos" severity="secondary" outlined icon="pi pi-eraser" @click="clear" />
      <Button label="Filtrar" icon="pi pi-filter" @click="apply" />
    </div>
  </section>
</template>

<style scoped>
.dashboard-filters {
  border: 1px solid var(--p-content-border-color, #dfe1e6);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}
.dashboard-filters__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem 1.25rem;
}
.dashboard-filters__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
/* Los FormField del filtro no necesitan el margen inferior del formulario. */
.dashboard-filters__grid :deep(.form-field) {
  margin-bottom: 0;
}
</style>
