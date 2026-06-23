import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { computed, ref } from 'vue'
import type { OpsEvent } from '@/shared/types'

vi.mock('@/features/incidents/composables/useIncidents', () => ({ useIncidents: vi.fn() }))
vi.mock('@/features/events/composables/useEvents', () => ({ useEvents: vi.fn() }))

import { useIncidents } from '@/features/incidents/composables/useIncidents'
import { useEvents } from '@/features/events/composables/useEvents'
import DashboardPage from '../DashboardPage.vue'

const fetchIncidents = vi.fn()
const fetchEvents = vi.fn()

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

const StatCardStub = { name: 'StatCard', props: ['title', 'value', 'icon'], template: '<div />' }
const EventsTableStub = { name: 'EventsTable', props: ['events', 'loading'], template: '<div />' }

function mountPage() {
  return mount(DashboardPage, {
    global: {
      stubs: {
        AppLayout: { template: '<div><slot /></div>' },
        StatCard: StatCardStub,
        EventsTable: EventsTableStub,
      },
    },
  })
}

describe('DashboardPage', () => {
  beforeEach(() => {
    fetchIncidents.mockReset()
    fetchEvents.mockReset()
    vi.mocked(useIncidents).mockReturnValue({
      incidents: ref([]),
      loading: ref(false),
      error: ref(null),
      openCount: computed(() => 4),
      resolvedCount: computed(() => 6),
      fetchIncidents,
      createIncident: vi.fn(),
      createIncidentFromEvent: vi.fn(),
    })
    vi.mocked(useEvents).mockReturnValue({
      events: ref(events),
      loading: ref(false),
      error: ref(null),
      fetchEvents,
      createEvent: vi.fn(),
    })
  })

  it('carga incidentes y eventos al montarse', async () => {
    mountPage()
    await flushPromises()
    expect(fetchIncidents).toHaveBeenCalledTimes(1)
    expect(fetchEvents).toHaveBeenCalledTimes(1)
  })

  it('muestra en las tarjetas las métricas de incidentes abiertos y resueltos', () => {
    const wrapper = mountPage()
    const values = wrapper.findAllComponents(StatCardStub).map((c) => c.props('value'))
    expect(values).toEqual([4, 6])
  })

  it('entrega los eventos y el estado de carga a la tabla', () => {
    const wrapper = mountPage()
    const table = wrapper.findComponent(EventsTableStub)
    expect(table.props('events')).toEqual(events)
    expect(table.props('loading')).toBe(false)
  })
})
