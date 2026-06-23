<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Select from 'primevue/select'
import Textarea from 'primevue/textarea'
import Button from 'primevue/button'

import AppLayout from '@/shared/components/AppLayout.vue'
import FormField from '@/shared/components/FormField.vue'
import { useIncidents } from '../composables/useIncidents'
import {
  applicationOptions,
  severityOptions,
  statusOptions,
} from '@/shared/constants/options'
import type { BusinessSeverity, IncidentStatus } from '@/shared/types'

const router = useRouter()
const toast = useToast()
const { createIncident } = useIncidents()

const form = reactive({
  title: '',
  description: '',
  affectedApp: '',
  severity: '' as BusinessSeverity | '',
  status: 'abierto' as IncidentStatus,
  assignee: '',
})

const saving = ref(false)

async function submit() {
  if (!form.title || !form.affectedApp || !form.severity) {
    toast.add({ severity: 'warn', summary: 'Completa los campos requeridos', life: 3000 })
    return
  }

  saving.value = true
  try {
    const incident = await createIncident({
      title: form.title,
      description: form.description,
      affectedApp: form.affectedApp,
      severity: form.severity,
      status: form.status,
      assignee: form.assignee,
    })
    toast.add({ severity: 'success', summary: `Incidente ${incident.id} creado`, life: 3000 })
    router.push({ name: 'incidents' })
  } catch (e) {
    const detail = e instanceof Error ? e.message : 'No se pudo crear el incidente'
    toast.add({ severity: 'error', summary: 'Error', detail, life: 4000 })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <AppLayout>
    <Card>
      <template #title>Crear incidente</template>
      <template #content>
        <form class="form" @submit.prevent="submit">
          <FormField label="Título" required>
            <InputText v-model="form.title" fluid />
          </FormField>

          <FormField label="Descripción">
            <Textarea v-model="form.description" rows="3" autoResize fluid />
          </FormField>

          <FormField label="Aplicación afectada" required>
            <Select
              v-model="form.affectedApp"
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

          <div class="form__actions">
            <Button label="Cancelar" severity="secondary" outlined :disabled="saving" @click="router.push({ name: 'incidents' })" />
            <Button label="Crear incidente" type="submit" icon="pi pi-check" :loading="saving" />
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
