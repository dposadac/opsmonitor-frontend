import type { Severity } from '@/shared/types'

/** Estado de un servicio monitoreado. */
export interface ServiceStatus {
  id: string
  name: string
  status: 'operational' | 'degraded' | 'down'
  latencyMs: number
}

/** Mapea el estado del servicio a una severidad visual de PrimeVue. */
export const statusSeverity: Record<ServiceStatus['status'], Severity> = {
  operational: 'success',
  degraded: 'warn',
  down: 'danger',
}
