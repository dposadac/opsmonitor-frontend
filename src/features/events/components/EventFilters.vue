<script setup lang="ts">
import { reactive } from 'vue'
import Select from 'primevue/select'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'
import FormField from '@/shared/components/FormField.vue'
import {
  applicationOptions,
  eventTypeOptions,
  severityOptions,
} from '@/shared/constants/options'
import type { QueryParams } from '@/shared/api/http'

/** Estado local del formulario de filtros del listado de eventos. */
interface EventFilterForm {
  originApplication: string
  eventType: string
  severity: string
  /** Rango [desde, hasta] del DatePicker en modo `range`. */
  range: (Date | null)[] | null
}

const emit = defineEmits<{
  apply: [params: QueryParams]
  clear: []
}>()

const form = reactive<EventFilterForm>({
  originApplication: '',
  eventType: '',
  severity: '',
  range: null,
})

/** Formatea una fecha a `YYYY-MM-DD` (formato que espera la API en from/to). */
function toIsoDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Traduce el formulario a los query params de la API (omite los vacíos). */
function toQueryParams(): QueryParams {
  const [from, to] = form.range ?? []
  return {
    originApplication: form.originApplication || undefined,
    eventType: form.eventType || undefined,
    severity: form.severity || undefined,
    from: from ? toIsoDate(from) : undefined,
    to: to ? toIsoDate(to) : undefined,
  }
}

function clear() {
  form.originApplication = ''
  form.eventType = ''
  form.severity = ''
  form.range = null
  emit('clear')
}

function apply() {
  emit('apply', toQueryParams())
}
</script>

<template>
  <section class="event-filters">
    <div class="event-filters__grid">
      <FormField label="Aplicación origen">
        <Select
          v-model="form.originApplication"
          :options="applicationOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Todas"
          showClear
          fluid
        />
      </FormField>

      <FormField label="Tipo evento">
        <Select
          v-model="form.eventType"
          :options="eventTypeOptions"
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

      <FormField label="Rango de fechas">
        <DatePicker
          v-model="form.range"
          selectionMode="range"
          dateFormat="dd/mm/yy"
          placeholder="Cualquiera"
          showIcon
          showButtonBar
          :manualInput="false"
          fluid
        />
      </FormField>
    </div>

    <div class="event-filters__actions">
      <Button label="Limpiar campos" severity="secondary" outlined icon="pi pi-eraser" @click="clear" />
      <Button label="Filtrar" icon="pi pi-filter" @click="apply" />
    </div>
  </section>
</template>

<style scoped>
.event-filters {
  border: 1px solid var(--p-content-border-color, #dfe1e6);
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}
.event-filters__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem 1.25rem;
}
.event-filters__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
/* Los FormField del filtro no necesitan el margen inferior del formulario. */
.event-filters__grid :deep(.form-field) {
  margin-bottom: 0;
}
</style>
