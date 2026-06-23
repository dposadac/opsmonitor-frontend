import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { computed, ref } from 'vue'
import type { OpsEvent } from '@/shared/types'

const push = vi.fn()
const toastAdd = vi.fn()
const createIncident = vi.fn()
const createIncidentFromEvent = vi.fn()
const createEvent = vi.fn()
const fetchEvents = vi.fn()

vi.mock('vue-router', () => ({ useRouter: () => ({ push }), useRoute: () => ({ path: '/eventos' }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: toastAdd }) }))
vi.mock('../../composables/useEvents', () => ({ useEvents: vi.fn() }))
vi.mock('@/features/incidents/composables/useIncidents', () => ({ useIncidents: vi.fn() }))

import { useEvents } from '../../composables/useEvents'
import { useIncidents } from '@/features/incidents/composables/useIncidents'
import EventListPage from '../EventListPage.vue'

const events: OpsEvent[] = [
  {
    id: 'EVT-1',
    traceId: 'EVENT-0001',
    sourceApp: 'api-gateway',
    type: 'caida',
    description: 'x',
    severity: 'critica',
    occurredAt: new Date('2026-06-22T10:00:00Z'),
  },
]

const ButtonStub = {
  name: 'Button',
  props: ['label'],
  emits: ['click'],
  template: '<button @click="$emit(\'click\')">{{ label }}</button>',
}
const DataTableStub = {
  name: 'DataTable',
  props: { value: { type: Array, default: () => [] }, loading: { type: Boolean, default: false } },
  template: '<div class="datatable"><slot /></div>',
}
const EventFormDialogStub = {
  name: 'EventFormDialog',
  props: { visible: { type: Boolean, default: false }, saving: { type: Boolean, default: false } },
  emits: ['update:visible', 'submit'],
  template: '<div class="event-form-dialog" />',
}

function mountPage() {
  return mount(EventListPage, {
    global: {
      stubs: {
        AppLayout: { template: '<div><slot /></div>' },
        EventFilters: true,
        EventFormDialog: EventFormDialogStub,
        DataTable: DataTableStub,
        Column: true,
        Tag: true,
        Button: ButtonStub,
      },
    },
  })
}

function buttonByText(wrapper: ReturnType<typeof mountPage>, text: string) {
  return wrapper.findAll('button').find((b) => b.text() === text)!
}

describe('EventListPage', () => {
  beforeEach(() => {
    push.mockReset()
    toastAdd.mockReset()
    createIncident.mockReset()
    createIncidentFromEvent.mockReset()
    createEvent.mockReset()
    fetchEvents.mockReset()
    vi.mocked(useEvents).mockReturnValue({
      events: ref(events),
      meta: ref(null),
      loading: ref(false),
      error: ref(null),
      fetchEvents,
      createEvent,
    })
    vi.mocked(useIncidents).mockReturnValue({
      incidents: ref([]),
      loading: ref(false),
      error: ref(null),
      openCount: computed(() => 0),
      resolvedCount: computed(() => 0),
      fetchIncidents: vi.fn(),
      createIncident,
      createIncidentFromEvent,
    })
  })

  it('carga los eventos al montarse', async () => {
    mountPage()
    await flushPromises()
    expect(fetchEvents).toHaveBeenCalledTimes(1)
  })

  it('abre el diálogo de creación al pulsar "Crear evento"', async () => {
    const wrapper = mountPage()
    expect(wrapper.findComponent(EventFormDialogStub).props('visible')).toBe(false)

    await buttonByText(wrapper, 'Crear evento').trigger('click')

    expect(wrapper.findComponent(EventFormDialogStub).props('visible')).toBe(true)
  })

  it('crea un evento al enviar el diálogo y recarga el listado', async () => {
    createEvent.mockResolvedValue({ id: 'EVT-9' })
    const wrapper = mountPage()
    await flushPromises()
    fetchEvents.mockClear()

    const payload = {
      sourceApp: 'api-gateway',
      type: 'caida',
      description: 'x',
      severity: 'critica' as const,
      occurredAt: new Date('2026-06-22T10:00:00Z'),
    }
    wrapper.findComponent(EventFormDialogStub).vm.$emit('submit', payload)
    await flushPromises()

    expect(createEvent).toHaveBeenCalledWith(payload)
    expect(toastAdd).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }))
    // Tras crear, recarga el listado.
    expect(fetchEvents).toHaveBeenCalledTimes(1)
  })

  it('genera un incidente por cada evento seleccionado y navega al listado', async () => {
    createIncident.mockResolvedValue({ id: 'INC-1' })
    const wrapper = mountPage()
    // Simula la selección de filas (v-model:selection de la DataTable).
    wrapper.findComponent(DataTableStub).vm.$emit('update:selection', events)
    await flushPromises()

    await buttonByText(wrapper, 'Generar incidentes').trigger('click')
    await flushPromises()

    expect(createIncident).toHaveBeenCalledTimes(events.length)
    expect(toastAdd).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }))
    expect(push).toHaveBeenCalledWith({ name: 'incidents' })
  })
})
