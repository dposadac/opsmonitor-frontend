import { computed, ref } from 'vue'
import type { Incident } from '@/shared/types'
import {
  incidentService,
  type CreateIncidentPayload,
  type CreateIncidentFromEventPayload,
} from '../services/incident.service'

/** Estado + métricas de incidentes, apoyado en el servicio HTTP de la feature. */
export function useIncidents() {
  const incidents = ref<Incident[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const openCount = computed(
    () => incidents.value.filter((i) => i.status !== 'resuelto').length,
  )
  const resolvedCount = computed(
    () => incidents.value.filter((i) => i.status === 'resuelto').length,
  )

  async function fetchIncidents() {
    loading.value = true
    error.value = null
    try {
      incidents.value = await incidentService.getAll()
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Error al cargar incidentes'
    } finally {
      loading.value = false
    }
  }

  function createIncident(payload: CreateIncidentPayload) {
    return incidentService.create(payload)
  }

  /** Genera un incidente a partir de un evento (payload con `idEvent`). */
  function createIncidentFromEvent(payload: CreateIncidentFromEventPayload) {
    return incidentService.createFromEvent(payload)
  }

  return {
    incidents,
    loading,
    error,
    openCount,
    resolvedCount,
    fetchIncidents,
    createIncident,
    createIncidentFromEvent,
  }
}
