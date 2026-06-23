import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'

// Mock del router: controlamos la ruta activa y espiamos la navegación.
const push = vi.fn()
const route = { path: '/eventos' }
vi.mock('vue-router', () => ({
  useRouter: () => ({ push }),
  useRoute: () => route,
}))

import AppLayout from '../AppLayout.vue'

function mountLayout() {
  return mount(AppLayout, {
    slots: { default: '<p class="content">contenido</p>' },
    global: { stubs: { Button: true } },
  })
}

describe('AppLayout', () => {
  beforeEach(() => {
    push.mockReset()
    route.path = '/eventos'
  })

  it('renderiza los ítems de navegación y el contenido del slot', () => {
    const wrapper = mountLayout()
    const labels = wrapper.findAll('.nav-item').map((b) => b.text())
    expect(labels).toEqual(['Dashboard', 'Eventos', 'Incidentes'])
    expect(wrapper.find('.content').text()).toBe('contenido')
  })

  it('marca como activo el ítem que coincide con la ruta actual', () => {
    const wrapper = mountLayout()
    const active = wrapper.findAll('.nav-item').filter((b) => b.classes().includes('nav-item--active'))
    expect(active).toHaveLength(1)
    expect(active[0]!.text()).toBe('Eventos')
  })

  it('navega a la ruta del ítem al hacer clic', async () => {
    const wrapper = mountLayout()
    const dashboard = wrapper.findAll('.nav-item')[0]!
    await dashboard.trigger('click')
    expect(push).toHaveBeenCalledWith('/')
  })
})
