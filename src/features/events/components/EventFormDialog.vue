<script setup lang="ts">
import { reactive, watch } from 'vue'
import Dialog from 'primevue/dialog'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'
import FormField from '@/shared/components/FormField.vue'
import {
  applicationOptions,
  eventTypeOptions,
  severityOptions,
} from '@/shared/constants/options'
import type { CreateEventPayload } from '../services/event.service'
import type { BusinessSeverity } from '@/shared/types'

const props = defineProps<{
  /** Visibilidad del diálogo (v-model:visible). */
  visible: boolean
  /** Estado de guardado, deshabilita los controles y muestra el spinner. */
  saving?: boolean
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  submit: [payload: CreateEventPayload]
}>()

/** Estado del formulario (mismo dominio que la página de creación). */
const form = reactive({
  sourceApp: '',
  type: '',
  description: '',
  severity: '' as BusinessSeverity | '',
  occurredAt: new Date() as Date | null,
})

function reset() {
  form.sourceApp = ''
  form.type = ''
  form.description = ''
  form.severity = ''
  form.occurredAt = new Date()
}

// Reinicia el formulario cada vez que se abre el diálogo.
watch(
  () => props.visible,
  (open) => {
    if (open) reset()
  },
)

function close() {
  emit('update:visible', false)
}

function submit() {
  if (!form.sourceApp || !form.type || !form.severity || !form.occurredAt) return
  emit('submit', {
    sourceApp: form.sourceApp,
    type: form.type,
    description: form.description,
    severity: form.severity,
    occurredAt: form.occurredAt,
  })
}
</script>

<template>
  <Dialog
    :visible="visible"
    modal
    header="Crear evento"
    :style="{ width: '32rem' }"
    :closable="!saving"
    @update:visible="emit('update:visible', $event)"
  >
    <form class="event-form" @submit.prevent="submit">
      <FormField label="Aplicación origen" required>
        <Select
          v-model="form.sourceApp"
          :options="applicationOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecciona una aplicación"
          fluid
        />
      </FormField>

      <FormField label="Tipo de evento" required>
        <Select
          v-model="form.type"
          :options="eventTypeOptions"
          optionLabel="label"
          optionValue="value"
          placeholder="Selecciona el tipo"
          fluid
        />
      </FormField>

      <FormField label="Descripción o causa">
        <Textarea v-model="form.description" rows="3" autoResize fluid />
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

      <FormField label="Fecha y hora de ocurrencia" required>
        <DatePicker v-model="form.occurredAt" showTime hourFormat="24" dateFormat="dd/mm/yy" fluid />
      </FormField>
    </form>

    <template #footer>
      <Button label="Cancelar" severity="secondary" outlined :disabled="saving" @click="close" />
      <Button label="Crear evento" icon="pi pi-check" :loading="saving" @click="submit" />
    </template>
  </Dialog>
</template>

<style scoped>
.event-form {
  display: flex;
  flex-direction: column;
}
</style>
