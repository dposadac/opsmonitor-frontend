import { describe, it, vi, beforeAll, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { ref, computed } from 'vue'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'
import type { OpsEvent } from '@/shared/types'

beforeAll(() => {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
  // @ts-expect-error global
  globalThis.matchMedia = window.matchMedia
  class RO {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  // @ts-expect-error polyfill
  globalThis.ResizeObserver = RO
  // @ts-expect-error polyfill
  window.ResizeObserver = RO
})

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }), useRoute: () => ({ path: '/eventos' }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: vi.fn() }) }))
vi.mock('../../composables/useEvents', () => ({ useEvents: vi.fn() }))
vi.mock('@/features/incidents/composables/useIncidents', () => ({ useIncidents: vi.fn() }))

import { useEvents } from '../../composables/useEvents'
import { useIncidents } from '@/features/incidents/composables/useIncidents'
import EventListPage from '../EventListPage.vue'

const events: OpsEvent[] = [
  { id: 'EVT-1', traceId: 'EVENT-0001', sourceApp: 'api-gateway', type: 'caida', description: 'x', severity: 'critica', occurredAt: new Date('2026-06-22T10:00:00Z') },
  { id: 'EVT-2', traceId: 'EVENT-0002', sourceApp: 'portal-web', type: 'latencia', description: 'y', severity: 'media', occurredAt: new Date('2026-06-21T10:00:00Z') },
]

beforeEach(() => {
  vi.mocked(useEvents).mockReturnValue({
    events: ref(events),
    loading: ref(false),
    error: ref(null),
    fetchEvents: vi.fn(),
    createEvent: vi.fn(),
  })
  vi.mocked(useIncidents).mockReturnValue({
    incidents: ref([]),
    loading: ref(false),
    error: ref(null),
    openCount: computed(() => 0),
    resolvedCount: computed(() => 0),
    fetchIncidents: vi.fn(),
    createIncident: vi.fn(),
  })
})

describe('repro2', () => {
  it('mounts EventListPage with real DataTable, selects a row, then unmounts', async () => {
    const wrapper = mount(EventListPage, {
      attachTo: document.body,
      global: {
        plugins: [[PrimeVue, { ripple: true }], ToastService],
        stubs: { AppLayout: { template: '<div><slot /></div>' } },
      },
    })
    await flushPromises()
    // selecciona la primera fila (checkbox de selección múltiple)
    const checkbox = wrapper.find('tbody tr td input[type="checkbox"]')
    if (checkbox.exists()) {
      await checkbox.setValue(true)
      await flushPromises()
    }
    wrapper.unmount()
    await flushPromises()
  })
})
