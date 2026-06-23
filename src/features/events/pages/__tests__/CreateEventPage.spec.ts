import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'

const push = vi.fn()
const toastAdd = vi.fn()
const createEvent = vi.fn()

vi.mock('vue-router', () => ({ useRouter: () => ({ push }), useRoute: () => ({ path: '/eventos/nuevo' }) }))
vi.mock('primevue/usetoast', () => ({ useToast: () => ({ add: toastAdd }) }))
vi.mock('../../composables/useEvents', () => ({ useEvents: () => ({ createEvent }) }))

import CreateEventPage from '../CreateEventPage.vue'

// Stub de Select/Textarea que se comporta como un input nativo, de modo que
// `setValue` actualice el v-model del formulario igual que en producción.
const SelectStub = {
  name: 'Select',
  props: ['modelValue'],
  emits: ['update:modelValue'],
  template: `<input class="stub-select" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" />`,
}
const TextareaStub = {
  name: 'Textarea',
  props: ['modelValue'],
  emits: ['update:modelValue'],
  template: `<textarea class="stub-textarea" :value="modelValue" @input="$emit('update:modelValue', $event.target.value)" />`,
}
const ButtonStub = {
  name: 'Button',
  props: ['label', 'type'],
  template: `<button :type="type" @click="$emit('click')">{{ label }}</button>`,
}

function mountPage() {
  return mount(CreateEventPage, {
    global: {
      stubs: {
        AppLayout: { template: '<div><slot /></div>' },
        FormField: { template: '<div><slot /></div>' },
        Card: { template: '<div><slot name="title" /><slot name="content" /></div>' },
        Select: SelectStub,
        Textarea: TextareaStub,
        DatePicker: true,
        Button: ButtonStub,
      },
    },
  })
}

async function fillRequired(wrapper: ReturnType<typeof mountPage>) {
  const selects = wrapper.findAll('input.stub-select') // [sourceApp, type, severity]
  await selects[0]!.setValue('api-gateway')
  await selects[1]!.setValue('caida')
  await selects[2]!.setValue('critica')
}

describe('CreateEventPage', () => {
  beforeEach(() => {
    push.mockReset()
    toastAdd.mockReset()
    createEvent.mockReset()
    createEvent.mockResolvedValue({ id: 'EVT-9' })
  })

  it('avisa y no crea el evento cuando faltan campos requeridos', async () => {
    const wrapper = mountPage()
    await wrapper.get('form').trigger('submit')
    expect(createEvent).not.toHaveBeenCalled()
    expect(toastAdd).toHaveBeenCalledWith(expect.objectContaining({ severity: 'warn' }))
  })

  it('crea el evento, confirma con toast y vuelve al listado cuando el formulario es válido', async () => {
    const wrapper = mountPage()
    await fillRequired(wrapper)
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(createEvent).toHaveBeenCalledWith(
      expect.objectContaining({ sourceApp: 'api-gateway', type: 'caida', severity: 'critica' }),
    )
    expect(toastAdd).toHaveBeenCalledWith(expect.objectContaining({ severity: 'success' }))
    expect(push).toHaveBeenCalledWith({ name: 'events' })
  })

  it('muestra un toast de error y no navega si el servicio falla', async () => {
    createEvent.mockRejectedValue(new Error('backend caído'))
    const wrapper = mountPage()
    await fillRequired(wrapper)
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(toastAdd).toHaveBeenCalledWith(
      expect.objectContaining({ severity: 'error', detail: 'backend caído' }),
    )
    expect(push).not.toHaveBeenCalled()
  })
})
