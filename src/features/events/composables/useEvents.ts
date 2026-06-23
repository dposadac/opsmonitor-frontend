import { ref } from 'vue'
import type { QueryParams } from '@/shared/api/http'
import type { PaginationMeta } from '@/shared/api/pagination'
import type { OpsEvent } from '@/shared/types'
import { eventService, type CreateEventPayload } from '../services/event.service'

/** Estado + acciones de eventos, apoyado en el servicio HTTP de la feature. */
export function useEvents() {
  const events = ref<OpsEvent[]>([])
  const meta = ref<PaginationMeta | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function fetchEvents(params?: QueryParams) {
    loading.value = true
    error.value = null
    try {
      const page = await eventService.getAll(params)
      events.value = page.data
      meta.value = page.meta
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Error al cargar eventos'
    } finally {
      loading.value = false
    }
  }

  function createEvent(payload: CreateEventPayload) {
    return eventService.create(payload)
  }

  return { events, meta, loading, error, fetchEvents, createEvent }
}
