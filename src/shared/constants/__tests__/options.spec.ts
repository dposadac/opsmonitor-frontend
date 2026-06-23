import { describe, it, expect } from 'vitest'
import {
  applicationOptions,
  labelOf,
  severityTag,
  statusTag,
} from '../options'

describe('labelOf', () => {
  it('traduce el value a su label legible', () => {
    expect(labelOf(applicationOptions, 'api-gateway')).toBe('API Gateway')
  })

  it('devuelve el value original cuando no hay opción que coincida', () => {
    expect(labelOf(applicationOptions, 'desconocida')).toBe('desconocida')
  })
})

describe('mapeos de severidad/estado a color de Tag', () => {
  it('marca la severidad crítica como danger', () => {
    expect(severityTag.critica).toBe('danger')
  })

  it('marca un incidente resuelto como success y uno abierto como danger', () => {
    expect(statusTag.resuelto).toBe('success')
    expect(statusTag.abierto).toBe('danger')
  })
})
