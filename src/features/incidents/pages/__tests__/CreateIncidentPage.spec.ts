import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const push = vi.fn()
const toastAdd = vi.fn()
const createIncident = vi.fn()

vi.mock('vue-router', () => ({ useRouter: () => ({ push }), useRoute: () => ({ path: '/incidentes/nuevo' }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: toastAdd }) }))
vi.mock('../../composables/useIncidents', () => ({ useIncidents: () => ({ createIncident }) }))

import CreateIncidentPage from '../CreateIncidentPage.vue'

const InputTextStub = {
  name: 'InputText',
  props: ['modelValue'],
  emits: ['update:modelValue'],
  template: `<input class="stub-text" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" />`,
}
const SelectStub = {
  name: 'Select',
  props: ['modelValue'],
  emits: ['update:modelValue'],
  template: `<input class="stub-select" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" />`,
}
const ButtonStub = {
  name: 'Button',
  props: ['label', 'type'],
  template: `<button :type="type" @click="$emit('click')">{{ label }}</button>`,
}

function mountPage() {
  return mount(CreateIncidentPage, {
    global: {
      stubs: {
        AppLayout: { template: '<div><slot /></div>' },
        FormField: { template: '<div><slot /></div>' },
        Card: { template: '<div><slot name="title" /><slot name="content" /></div>' },
        InputText: InputTextStub,
        Select: SelectStub,
        Textarea: true,
        Button: ButtonStub,
      },
    },
  })
}

async function fillRequired(wrapper: ReturnType<typeof mountPage>) {
  await wrapper.findAll('input.stub-text')[0]!.setValue('Caída del gateway') // título
  const selects = wrapper.findAll('input.stub-select') // [affectedApp, severity, status]
  await selects[0]!.setValue('api-gateway')
  await selects[1]!.setValue('critica')
}

describe('CreateIncidentPage', () => {
  beforeEach(() => {
    push.mockReset()
    toastAdd.mockReset()
    createIncident.mockReset()
    createIncident.mockResolvedValue({ id: 'INC-9' })
  })

  it('avisa y no crea el incidente cuando faltan campos requeridos', async () => {
    const wrapper = mountPage()
    await wrapper.get('form').trigger('submit')
    expect(createIncident).not.toHaveBeenCalled()
    expect(toastAdd).toHaveBeenCalledWith(expect.objectContaining({ severity: 'warn' }))
  })

  it('crea el incidente con el estado inicial "abierto" y navega al listado', async () => {
    const wrapper = mountPage()
    await fillRequired(wrapper)
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(createIncident).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Caída del gateway',
        affectedApp: 'api-gateway',
        severity: 'critica',
        status: 'abierto',
      }),
    )
    expect(toastAdd).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }))
    expect(push).toHaveBeenCalledWith({ name: 'incidents' })
  })

  it('muestra un toast de error y no navega si el servicio falla', async () => {
    createIncident.mockRejectedValue(new Error('sin conexión'))
    const wrapper = mountPage()
    await fillRequired(wrapper)
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(toastAdd).toHaveBeenCalledWith(
      expect.objectContaining({ severity: 'error', detail: 'sin conexión' }),
    )
    expect(push).not.toHaveBeenCalled()
  })
})
