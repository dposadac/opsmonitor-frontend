/**
 * Servicio HTTP transversal basado en `fetch`.
 * Centraliza base URL, headers, serialización JSON y manejo de errores (DRY).
 *
 * Se expone como una factory `createHttp(baseUrl)` para poder inyectar un
 * cliente con la base URL de cada microservicio (eventos, incidentes, ...),
 * y un singleton `http` con la base por defecto para usos genéricos.
 */

const DEFAULT_BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

export type QueryParams = Record<string, string | number | boolean | undefined | null>

/** Error normalizado de cualquier petición HTTP. */
export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly statusText: string,
    public readonly data: unknown,
  ) {
    super(`HTTP ${status} ${statusText}`)
    this.name = 'HttpError'
  }
}

/** Une base URL + path evitando barras duplicadas (`/api/events/` + `/list`). */
function joinUrl(baseUrl: string, path: string): string {
  const base = baseUrl.replace(/\/+$/, '')
  const suffix = path.startsWith('/') ? path : `/${path}`
  return `${base}${suffix}`
}

function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const url = new URL(joinUrl(baseUrl, path), window.location.origin)
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

async function parse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T
  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : await response.text()

  if (!response.ok) {
    throw new HttpError(response.status, response.statusText, data)
  }
  return data as T
}

function request<T>(
  baseUrl: string,
  method: string,
  path: string,
  options: { body?: unknown; query?: QueryParams } = {},
): Promise<T> {
  const hasBody = options.body !== undefined
  return fetch(buildUrl(baseUrl, path, options.query), {
    method,
    headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
    body: hasBody ? JSON.stringify(options.body) : undefined,
  }).then((res) => parse<T>(res))
}

/** Crea un cliente HTTP atado a una base URL concreta. */
export function createHttp(baseUrl: string = DEFAULT_BASE_URL) {
  return {
    get: <T>(path: string, query?: QueryParams) => request<T>(baseUrl, 'GET', path, { query }),
    post: <T>(path: string, body?: unknown) => request<T>(baseUrl, 'POST', path, { body }),
    put: <T>(path: string, body?: unknown) => request<T>(baseUrl, 'PUT', path, { body }),
    patch: <T>(path: string, body?: unknown) => request<T>(baseUrl, 'PATCH', path, { body }),
    delete: <T>(path: string, query?: QueryParams) => request<T>(baseUrl, 'DELETE', path, { query }),
  }
}

/** Tipo del cliente HTTP, útil para inyectarlo en los servicios de feature. */
export type HttpClient = ReturnType<typeof createHttp>

/** Cliente por defecto (base URL genérica). */
export const http = createHttp()
