<script setup lang="ts">
import Card from 'primevue/card'
import AppLayout from '@/shared/components/AppLayout.vue'
import ServiceStatusTable from '../components/ServiceStatusTable.vue'
import { useServiceStatus } from '../composables/useServiceStatus'

/** Page = orquesta los componentes de la feature dentro del layout. */
const { services, loading } = useServiceStatus()
</script>

<template>
  <AppLayout>
    <Card>
      <template #title>Estado de servicios</template>
      <template #content>
        <ServiceStatusTable :services="services" :loading="loading" />
      </template>
    </Card>
  </AppLayout>
</template>
