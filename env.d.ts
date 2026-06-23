/// <reference types="vite/client" />

// Shim para resolver imports `*.vue` desde archivos `.ts` (p. ej. los .spec.ts)
// con el servicio TypeScript estándar. Bajo `vue-tsc`/Volar la resolución real
// de cada SFC tiene prioridad, así que no se pierde el tipado de props.
declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<Record<string, unknown>, Record<string, unknown>, unknown>
  export default component
}

interface ImportMetaEnv {
  /** URL base de la API genérica. Por defecto `/api`. */
  readonly VITE_API_URL?: string
  /** URL base del microservicio de eventos. */
  readonly VITE_EVENTS_API_URL?: string
  /** URL base del microservicio de incidentes. */
  readonly VITE_INCIDENTS_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
