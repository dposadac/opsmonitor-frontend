import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import EventsTable from '../EventsTable.vue'
import type { OpsEvent } from '@/shared/types'

// Stub de la DataTable de PrimeVue: nos interesa verificar el cableado de
// props (qué datos y configuración recibe), no el render interno de la librería.
const DataTableStub = {
  name: 'DataTable',
  props: {
    value: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    rows: { type: Number, default: 0 },
    paginator: { type: Boolean, default: false },
  },
  template: '<div class="datatable"><slot /></div>',
}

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

function mountTable(props: { events: OpsEvent[]; loading?: boolean }) {
  return mount(EventsTable, {
    props,
    global: {
      stubs: { DataTable: DataTableStub, Column: true, Tag: true },
    },
  })
}

describe('EventsTable', () => {
  it('entrega los eventos recibidos a la DataTable', () => {
    const wrapper = mountTable({ events })
    expect(wrapper.findComponent(DataTableStub).props('value')).toEqual(events)
  })

  it('propaga el estado de carga a la DataTable', () => {
    const wrapper = mountTable({ events, loading: true })
    expect(wrapper.findComponent(DataTableStub).props('loading')).toBe(true)
  })

  it('configura la paginación de a 5 filas', () => {
    const wrapper = mountTable({ events })
    const table = wrapper.findComponent(DataTableStub)
    expect(table.props('paginator')).toBe(true)
    expect(table.props('rows')).toBe(5)
  })
})
