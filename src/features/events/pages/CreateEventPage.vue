<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Card from 'primevue/card'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import DatePicker from 'primevue/datepicker'
import Button from 'primevue/button'

import AppLayout from '@/shared/components/AppLayout.vue'
import FormField from '@/shared/components/FormField.vue'
import { useEvents } from '../composables/useEvents'
import {
  applicationOptions,
  eventTypeOptions,
  severityOptions,
} from '@/shared/constants/options'
import type { BusinessSeverity } from '@/shared/types'

const router = useRouter()
const toast = useToast()
const { createEvent } = useEvents()

const form = reactive({
  sourceApp: '',
  type: '',
  description: '',
  severity: '' as BusinessSeverity | '',
  occurredAt: new Date() as Date | null,
})

const saving = ref(false)

async function submit() {
  if (!form.sourceApp || !form.type || !form.severity || !form.occurredAt) {
    toast.add({ severity: 'warn', summary: 'Completa los campos requeridos', life: 3000 })
    return
  }

  saving.value = true
  try {
    const event = await createEvent({
      sourceApp: form.sourceApp,
      type: form.type,
      description: form.description,
      severity: form.severity,
      occurredAt: form.occurredAt,
    })
    toast.add({ severity: 'success', summary: `Evento ${event.id} creado`, life: 3000 })
    router.push({ name: 'events' })
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'No se pudo crear el evento'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 4000 })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppLayout>
    <Card>
      <template #title>Crear evento</template>
      <template #content>
        <form class="form" @submit.prevent="submit">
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

          <div class="form__actions">
            <Button label="Cancelar" severity="secondary" outlined :disabled="saving" @click="router.push({ name: 'events' })" />
            <Button label="Crear evento" type="submit" icon="pi pi-check" :loading="saving" />
          </div>
        </form>
      </template>
    </Card>
  </AppLayout>
</template>

<style scoped>
.form {
  max-width: 560px;
}
.form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}
</style>
