import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import FormField from '../FormField.vue'

describe('FormField', () => {
  it('muestra la etiqueta recibida por props', () => {
    const wrapper = mount(FormField, { props: { label: 'Aplicación origen' } })
    expect(wrapper.text()).toContain('Aplicación origen')
  })

  it('marca el campo con asterisco cuando es requerido', () => {
    const wrapper = mount(FormField, { props: { label: 'Severidad', required: true } })
    const required = wrapper.find('.form-field__required')
    expect(required.exists()).toBe(true)
    expect(required.text()).toBe('*')
  })

  it('no muestra asterisco si no es requerido y renderiza el control del slot', () => {
    const wrapper = mount(FormField, {
      props: { label: 'Descripción' },
      slots: { default: '<input class="control" />' },
    })
    expect(wrapper.find('.form-field__required').exists()).toBe(false)
    expect(wrapper.find('input.control').exists()).toBe(true)
  })
})
