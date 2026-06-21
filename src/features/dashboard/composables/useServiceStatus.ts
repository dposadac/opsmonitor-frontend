import { ref } from 'vue'
import type { ServiceStatus } from '../types'

/**
 * Lógica de datos de la feature (separada de la vista).
 * Hoy devuelve datos mock; mañana se reemplaza por una llamada HTTP
 * sin tocar los componentes que lo consumen.
 */
export function useServiceStatus() {
  const services = ref<ServiceStatus[]>([
    { id: 'api', name: 'API Gateway', status: 'operational', latencyMs: 42 },
    { id: 'db', name: 'Base de datos', status: 'degraded', latencyMs: 180 },
    { id: 'queue', name: 'Cola de eventos', status: 'down', latencyMs: 0 },
    { id: 'cdn', name: 'CDN', status: 'operational', latencyMs: 18 },
  ])

  const loading = ref(false)

  return { services, loading }
}
