/** Tipos transversales compartidos entre features. */

export type Severity = 'success' | 'info' | 'warn' | 'danger' | 'secondary'

export interface Page<T> {
  items: T[]
  total: number
}
