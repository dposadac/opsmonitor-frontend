<script setup lang="ts">
import { reactive, watch } from 'vue'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'
import FormField from '@/shared/components/FormField.vue'
import { applicationOptions } from '@/shared/constants/options'
import { eventToIncidentFromEventDraft } from '../utils/eventToIncident'
import type { OpsEvent } from '@/shared/types'
import type { CreateIncidentFromEventPayload } from '@/features/incidents/services/incident.service'

const props = defineProps<{
  /** Visibilidad del diálogo (v-model:visible). */
  visible: boolean
  /** Evento de origen del que se genera el incidente. */
  event: OpsEvent | null
  /** Estado de guardado, deshabilita los controles y muestra el spinner. */
  saving?: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  submit: [payload: CreateIncidentFromEventPayload]
}>()

/** Opciones del contrato del backend (enums en inglés). */
const severityOptions = [
  { label: 'Baja', value: 'low' },
  { label: 'Media', value: 'medium' },
  { label: 'Alta', value: 'high' },
  { label: 'Crítica', value: 'critical' },
]
const statusOptions = [
  { label: 'Abierto', value: 'open' },
  { label: 'En progreso', value: 'in_progress' },
  { label: 'Resuelto', value: 'resolved' },
]

/** Estado del formulario, precargado desde el evento seleccionado. */
const form = reactive<CreateIncidentFromEventPayload>({
  title: '',
  description: '',
  affected_app: '',
  assignee: '',
  severity: 'low',
  status: 'open',
  idEvent: '',
})

/** Precarga el formulario con los datos derivados del evento al abrir. */
watch(
  () => props.visible,
  (open) => {
    if (open && props.event) {
      Object.assign(form, eventToIncidentFromEventDraft(props.event))
    }
  },
)

function close() {
  emit('update:visible', false)
}

function submit() {
  if (!form.title || !form.affected_app || !form.severity || !form.idEvent) return
  emit('submit', { ...form })
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    header="Generar incidente"
    :style="{ width: '32rem' }"
    :closable="!saving"
    @update:visible="emit('update:visible', $event)"
  >
    <form class="incident-form" @submit.prevent="submit">
      <FormField label="Título" required>
        <InputText v-model="form.title" fluid />
      </FormField>

      <FormField label="Descripción">
        <Textarea v-model="form.description" rows="3" autoResize fluid />
      </FormField>

      <FormField label="Aplicación afectada" required>
        <Select
          v-model="form.affected_app"
          :options="applicationOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecciona una aplicación"
          fluid
        />
      </FormField>

      <FormField label="Severidad" required>
        <Select
          v-model="form.severity"
          :options="severityOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecciona la severidad"
          fluid
        />
      </FormField>

      <FormField label="Estado" required>
        <Select
          v-model="form.status"
          :options="statusOptions"
          optionLabel="label"
          optionValue="value"
          fluid
        />
      </FormField>

      <FormField label="Responsable asignado">
        <InputText v-model="form.assignee" fluid />
      </FormField>

      <FormField label="Evento de origen">
        <InputText :model-value="form.idEvent" disabled fluid />
      </FormField>
    </form>

    <template #footer>
      <Button label="Cancelar" severity="secondary" outlined :disabled="saving" @click="close" />
      <Button label="Generar incidente" icon="pi pi-check" :loading="saving" @click="submit" />
    </template>
  </Dialog>
</template>

<style scoped>
.incident-form {
  display: flex;
  flex-direction: column;
}
</style>
