import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { computed, ref } from 'vue'
import type { Incident } from '@/shared/types'

const push = vi.fn()
vi.mock('vue-router', () => ({ useRouter: () => ({ push }), useRoute: () => ({ path: '/incidentes' }) }))
vi.mock('../../composables/useIncidents', () => ({ useIncidents: vi.fn() }))

import { useIncidents } from '../../composables/useIncidents'
import IncidentListPage from '../IncidentListPage.vue'

const fetchIncidents = vi.fn()
const incidents: Incident[] = [
  {
    id: 'INC-1',
    title: 'Caída del gateway',
    description: '',
    affectedApp: 'api-gateway',
    severity: 'critica',
    status: 'abierto',
    assignee: '',
  },
]

const DataTableStub = {
  name: 'DataTable',
  props: { value: { type: Array, default: () => [] }, loading: { type: Boolean, default: false } },
  template: '<div class="datatable"><slot /></div>',
}
const ButtonStub = {
  name: 'Button',
  props: ['label'],
  emits: ['click'],
  template: '<button @click="$emit(\'click\')">{{ label }}</button>',
}

function mountPage() {
  return mount(IncidentListPage, {
    global: {
      stubs: {
        AppLayout: { template: '<div><slot /></div>' },
        DataTable: DataTableStub,
        Column: true,
        Tag: true,
        Button: ButtonStub,
      },
    },
  })
}

describe('IncidentListPage', () => {
  beforeEach(() => {
    push.mockReset()
    fetchIncidents.mockReset()
    vi.mocked(useIncidents).mockReturnValue({
      incidents: ref(incidents),
      loading: ref(false),
      error: ref(null),
      openCount: computed(() => 0),
      resolvedCount: computed(() => 0),
      fetchIncidents,
      createIncident: vi.fn(),
    })
  })

  it('carga los incidentes al montarse', async () => {
    mountPage()
    await flushPromises()
    expect(fetchIncidents).toHaveBeenCalledTimes(1)
  })

  it('entrega los incidentes a la tabla', () => {
    const wrapper = mountPage()
    expect(wrapper.findComponent(DataTableStub).props('value')).toEqual(incidents)
  })

  it('navega a la creación de incidente al pulsar "Crear incidente"', async () => {
    const wrapper = mountPage()
    await wrapper.get('button').trigger('click')
    expect(push).toHaveBeenCalledWith({ name: 'create-incident' })
  })
})
