import { describe, it, vi, beforeAll } from 'vitest'
import { mount } from '@vue/test-utils'
import PrimeVue from 'primevue/config'
import ToastService from 'primevue/toastservice'

beforeAll(() => {
  // jsdom no implementa matchMedia; PrimeVue Select lo usa en mounted.
  // En el navegador real sí existe, así que lo polyfilleamos para aislar
  // el verdadero fallo de unmount.
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia
  // @ts-expect-error global usado por el bundle de PrimeVue
  globalThis.matchMedia = window.matchMedia

  class RO {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  // @ts-expect-error polyfill jsdom
  globalThis.ResizeObserver = RO
  // @ts-expect-error polyfill jsdom
  window.ResizeObserver = RO
})

vi.mock('vue-router', () => ({ useRouter: () => ({ push: vi.fn() }), useRoute: () => ({ path: '/' }) }))
vi.mock('../../composables/useEvents', () => ({ useEvents: () => ({ createEvent: vi.fn() }) }))

import CreateEventPage from '../CreateEventPage.vue'

describe('repro', () => {
  it('mounts and unmounts CreateEventPage with real PrimeVue', async () => {
    const wrapper = mount(CreateEventPage, {
      global: {
        plugins: [[PrimeVue, { ripple: true }], ToastService],
        stubs: { AppLayout: { template: '<div><slot /></div>' } },
      },
    })
    await new Promise((r) => setTimeout(r, 0))
    wrapper.unmount()
    await new Promise((r) => setTimeout(r, 0))
  })
})
