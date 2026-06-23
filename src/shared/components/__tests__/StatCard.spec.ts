import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import StatCard from '../StatCard.vue'

describe('StatCard', () => {
  it('muestra el título y el valor de la métrica', () => {
    const wrapper = mount(StatCard, {
      props: { title: 'Total incidentes abiertos', value: 7 },
    })
    expect(wrapper.find('.stat-card__title').text()).toBe('Total incidentes abiertos')
    expect(wrapper.find('.stat-card__value').text()).toBe('7')
  })

  it('renderiza el icono cuando se le pasa por props', () => {
    const wrapper = mount(StatCard, {
      props: { title: 'Resueltos', value: 3, icon: 'pi pi-check-circle' },
    })
    const icon = wrapper.find('.stat-card__icon')
    expect(icon.exists()).toBe(true)
    expect(icon.classes()).toContain('pi-check-circle')
  })

  it('omite el icono cuando no se proporciona', () => {
    const wrapper = mount(StatCard, { props: { title: 'Abiertos', value: 0 } })
    expect(wrapper.find('.stat-card__icon').exists()).toBe(false)
  })
})
