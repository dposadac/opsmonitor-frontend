/**
 * Model genérico de respuestas paginadas del backend.
 *
 * Todos los listados (`/list?page=&limit=&...`) devuelven la misma envoltura
 * `{ data, meta }`, por lo que se centraliza aquí para reutilizarla en cualquier
 * feature (eventos, incidentes, ...) sin duplicar la forma de la paginación.
 */

/** Metadatos de paginación que acompañan a cada listado. */
export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

/** Forma cruda `{ data, meta }` tal cual la devuelve el backend. */
export interface PaginatedPayload<T> {
  data: T[]
  meta: PaginationMeta
}

/** Query params comunes de paginación/filtrado de los listados. */
export interface PaginationParams {
  page?: number
  limit?: number
}

/**
 * Model genérico que envuelve una página de resultados de tipo `T`.
 *
 * Se construye desde el payload del backend ({@link PaginatedPayload}) y expone
 * los datos junto con metadatos y getters de conveniencia (`isEmpty`, ...).
 */
export class Paginated<T> {
  constructor(
    public readonly data: T[],
    public readonly meta: PaginationMeta,
  ) {}

  /** Crea el model a partir del payload crudo `{ data, meta }`. */
  static from<T>(payload: PaginatedPayload<T>): Paginated<T> {
    return new Paginated<T>(payload.data, payload.meta)
  }

  /**
   * Igual que {@link from}, pero mapea cada item con `mapItem`.
   * Útil para normalizar la entidad (p. ej. parsear fechas) sin perder la meta.
   */
  static fromMapped<R, T>(
    payload: PaginatedPayload<R>,
    mapItem: (item: R) => T,
  ): Paginated<T> {
    return new Paginated<T>(payload.data.map(mapItem), payload.meta)
  }

  /** Model vacío (sin resultados), útil como estado inicial. */
  static empty<T>(limit = 20): Paginated<T> {
    return new Paginated<T>([], {
      total: 0,
      page: 1,
      limit,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    })
  }

  get isEmpty(): boolean {
    return this.data.length === 0
  }

  get total(): number {
    return this.meta.total
  }
}
