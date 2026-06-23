import { createHttp, type HttpClient, type QueryParams } from '@/shared/api/http'
import { Paginated, type PaginatedPayload } from '@/shared/api/pagination'
import type { BusinessSeverity, OpsEvent } from '@/shared/types'
import { EVENTS_API_URL, eventEndpoints } from '../constants/endpoints'

/** Payload de creación (el id y el traceId los asigna el backend). */
export type CreateEventPayload = Omit<OpsEvent, 'id' | 'traceId'>

/**
 * Forma cruda de un evento tal cual lo devuelve el backend de eventos.
 * Difiere del dominio {@link OpsEvent} en los nombres de los campos y en la
 * severidad (que llega en inglés), por eso se mapea con {@link toOpsEvent}.
 */
export interface EventDto {
  id: string
  traceId: string
  originApplication: string
  eventType: string
  description: string
  severity: string
  occurredAt?: string
}

/** Normaliza la severidad en inglés de la API a la severidad de negocio. */
const severityFromApi: Record<string, BusinessSeverity> = {
  critical: 'critica',
  high: 'alta',
  medium: 'media',
  low: 'baja',
}

/** Traduce la severidad de negocio a la severidad en inglés que espera la API. */
const severityToApi: Record<BusinessSeverity, string> = {
  critica: 'critical',
  alta: 'high',
  media: 'medium',
  baja: 'low',
}

function normalizeSeverity(value: string): BusinessSeverity {
  return severityFromApi[value.toLowerCase()] ?? (value as BusinessSeverity)
}

/** Cuerpo de la petición de creación tal cual lo espera el backend de eventos. */
export interface CreateEventDto {
  originApplication: string
  eventType: string
  severity: string
  description: string
  ocurredDate: string
}

/** Mapea el payload de dominio al DTO de creación de la API. */
export function toCreateEventDto(payload: CreateEventPayload): CreateEventDto {
  return {
    originApplication: payload.sourceApp,
    eventType: payload.type,
    severity: severityToApi[payload.severity] ?? payload.severity,
    description: payload.description,
    ocurredDate: payload.occurredAt.toISOString(),
  }
}

/** Mapea el DTO del backend al model de dominio {@link OpsEvent}. */
export function toOpsEvent(dto: EventDto): OpsEvent {
  return {
    id: dto.id,
    traceId: dto.traceId,
    sourceApp: dto.originApplication,
    type: dto.eventType,
    description: dto.description,
    severity: normalizeSeverity(dto.severity),
    occurredAt: dto.occurredAt ? new Date(dto.occurredAt) : new Date(),
  }
}

/**
 * Servicio de la feature de eventos. Inyecta el cliente HTTP compartido
 * (`http.ts`) configurado con la base URL del microservicio de eventos.
 */
export function createEventService(http: HttpClient = createHttp(EVENTS_API_URL)) {
  return {
    /**
     * Lista eventos paginados; el payload se envía como query params
     * (`page`, `limit`, `originApplication`, `eventType`, `severity`, `from`,
     * `to`, ...). Devuelve el model genérico {@link Paginated}.
     */
    getAll: (payload?: QueryParams) =>
      http
        .get<PaginatedPayload<EventDto>>(eventEndpoints.list, payload)
        .then((res) => Paginated.fromMapped(res, toOpsEvent)),
    /** Crea un evento, mapeando el payload de dominio al DTO de la API. */
    create: (payload: CreateEventPayload) =>
      http.post<OpsEvent>(eventEndpoints.create, toCreateEventDto(payload)),
    /** Actualiza un evento por id. */
    update: (id: string, payload: Partial<CreateEventPayload>) =>
      http.patch<OpsEvent>(eventEndpoints.update(id), payload),
  }
}

export const eventService = createEventService()
