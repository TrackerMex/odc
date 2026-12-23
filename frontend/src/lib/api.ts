import { createIsomorphicFn } from '@tanstack/react-start'
import type { SessionUser } from './session'
import { executiveSearchParams } from './executive-query'
import type { ExecutiveQuery } from './executive-query'
import type {
  MonthlyPurchaseSummary,
  NotificationFeed,
  ExecutiveDashboardResponse,
  ExecutiveTaskPage,
  Odc,
  Quotation,
  OdcPage,
  OdcPayload,
  OdcStatus,
  Supplier,
} from './odc'
import {
  expireClientSession,
  resetClientSessionExpiration,
} from './session-expiration'

export const ODC_MUTATED_EVENT = 'odc:mutated'

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Matches the dev proxy target in vite.config.ts. Overridable via
// API_BASE_URL for Docker, where the backend is reachable as
// http://backend:3001 (docker-compose service name), not localhost.
const DEFAULT_SERVER_API_BASE_URL = 'http://localhost:3001'

export function isServer(): boolean {
  return typeof window === 'undefined'
}

// Node's fetch (used during SSR beforeLoad/loaders) requires an absolute
// URL, unlike the browser's fetch, which resolves relative paths against
// the current origin. Only the server needs the full URL; the browser keeps
// using the relative path through the dev/prod proxy (unchanged, R1).
function resolveUrl(path: string): string {
  if (!isServer()) return path
  const base = process.env.API_BASE_URL ?? DEFAULT_SERVER_API_BASE_URL
  return `${base}${path}`
}

// Node's fetch also doesn't forward the browser's cookies the way the
// browser's own fetch does, so SSR requests would otherwise always look
// unauthenticated. Forward the incoming request's Cookie header when one is
// available; the client implementation is a no-op (the browser handles its
// own cookies).
//
// `@tanstack/react-start/server` is server-only (importing it directly from
// isomorphic code is rejected by the build's import-protection plugin, and
// broke the dev SSR module runner too — verified against the real dev
// server in Docker). createIsomorphicFn() is the framework-provided escape
// hatch for exactly this: its compiler splits the .server()/.client() pair
// per bundle, so the server-only import here never reaches the client.
const getIncomingCookieHeader = createIsomorphicFn()
  .server(async (): Promise<string | undefined> => {
    try {
      const { getRequestHeaders } = await import('@tanstack/react-start/server')
      return getRequestHeaders().get('cookie') ?? undefined
    } catch {
      return undefined
    }
  })
  .client(async (): Promise<string | undefined> => undefined)

async function resolveHeaders(
  init?: RequestInit,
): Promise<HeadersInit | undefined> {
  const cookie = await getIncomingCookieHeader()
  if (!cookie) return init?.headers

  const headers = new Headers(init?.headers)
  headers.set('cookie', cookie)
  return headers
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(resolveUrl(path), {
    ...init,
    headers: await resolveHeaders(init),
    credentials: 'include',
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const message =
      (body as { message?: string } | null)?.message ?? response.statusText
    if (response.status === 401 && path !== '/api/auth/login' && !isServer()) {
      expireClientSession()
    }
    const retryHeader =
      response.status === 429 ? response.headers.get('Retry-After') : null
    const retryAfterSeconds =
      response.status === 429 &&
      /^\d{1,6}$/.test(retryHeader ?? '') &&
      Number(retryHeader) > 0
        ? Number(retryHeader)
        : undefined
    throw new ApiError(response.status, message, retryAfterSeconds)
  }

  if (path === '/api/auth/login' && !isServer()) {
    resetClientSessionExpiration()
  }

  if (
    path.startsWith('/api/odcs') &&
    init?.method !== undefined &&
    init.method !== 'GET' &&
    !isServer()
  ) {
    window.dispatchEvent(new Event(ODC_MUTATED_EVENT))
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export function getMe(): Promise<SessionUser> {
  return apiFetch<SessionUser>('/api/auth/me')
}

export function login(credentials: {
  email: string
  password: string
}): Promise<{ user: SessionUser }> {
  return apiFetch<{ user: SessionUser }>('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })
}

export function logout(): Promise<{ success: true }> {
  return apiFetch<{ success: true }>('/api/auth/logout', { method: 'POST' })
}

function jsonRequest(method: 'POST' | 'PATCH', body?: unknown): RequestInit {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }
}

export function listOdcs(status: OdcStatus, page = 1): Promise<OdcPage> {
  const query = new URLSearchParams({ status, page: String(page) })
  return apiFetch<OdcPage>(`/api/odcs?${query.toString()}`)
}

export function getMonthlyPurchaseSummary(
  month: string,
): Promise<MonthlyPurchaseSummary> {
  const query = new URLSearchParams({ month })
  return apiFetch<MonthlyPurchaseSummary>(
    `/api/odcs/monthly-summary?${query.toString()}`,
  )
}

export function getExecutiveDashboard(
  month: string,
  filters: Partial<ExecutiveQuery> = {},
): Promise<ExecutiveDashboardResponse> {
  const query = executiveSearchParams({ ...filters, month })
  return apiFetch<ExecutiveDashboardResponse>(
    `/api/odcs/executive-dashboard?${query.toString()}`,
  )
}

export function getExecutiveTasks(
  page = 1,
  filters: Partial<ExecutiveQuery> = {},
): Promise<ExecutiveTaskPage> {
  const query = executiveSearchParams({ ...filters, page })
  return apiFetch<ExecutiveTaskPage>(
    `/api/odcs/executive-dashboard/tasks?${query.toString()}`,
  )
}

export function getOdc(id: string): Promise<Odc> {
  return apiFetch<Odc>(`/api/odcs/${encodeURIComponent(id)}`)
}

function quotationsPath(id: string) {
  return `/api/odcs/${encodeURIComponent(id)}/quotations`
}

export function quotationFileUrl(id: string, quotationId: string) {
  return `${quotationsPath(id)}/${encodeURIComponent(quotationId)}/file`
}

export function listQuotations(id: string) {
  return apiFetch<Quotation[]>(quotationsPath(id))
}

export function uploadQuotation(id: string, file: File, operationId: string) {
  const body = new FormData()
  body.set('file', file)
  body.set('operationId', operationId)
  return apiFetch<Quotation>(quotationsPath(id), { method: 'POST', body })
}

export function removeQuotation(id: string, quotationId: string) {
  return apiFetch<void>(
    `${quotationsPath(id)}/${encodeURIComponent(quotationId)}`,
    { method: 'DELETE' },
  )
}

export function listSuppliers(): Promise<Supplier[]> {
  return apiFetch<Supplier[]>('/api/suppliers')
}

export function getNotifications(): Promise<NotificationFeed> {
  return apiFetch<NotificationFeed>('/api/notifications')
}

export function markNotificationsRead(): Promise<{ success: true }> {
  return apiFetch<{ success: true }>(
    '/api/notifications/read',
    jsonRequest('POST'),
  )
}

export function createOdc(payload: OdcPayload): Promise<Odc> {
  return apiFetch<Odc>('/api/odcs', jsonRequest('POST', payload))
}

export function updateOdc(id: string, payload: OdcPayload): Promise<Odc> {
  return apiFetch<Odc>(
    `/api/odcs/${encodeURIComponent(id)}`,
    jsonRequest('PATCH', payload),
  )
}

export function submitOdc(id: string): Promise<Odc> {
  return apiFetch<Odc>(
    `/api/odcs/${encodeURIComponent(id)}/submit`,
    jsonRequest('POST'),
  )
}

export function approveBudget(id: string): Promise<Odc> {
  return apiFetch<Odc>(
    `/api/odcs/${encodeURIComponent(id)}/approve-budget`,
    jsonRequest('POST'),
  )
}

export function approvePurchase(id: string): Promise<Odc> {
  return apiFetch<Odc>(
    `/api/odcs/${encodeURIComponent(id)}/approve-purchase`,
    jsonRequest('POST'),
  )
}

export function rejectOdc(id: string, rejectionReason: string): Promise<Odc> {
  return apiFetch<Odc>(
    `/api/odcs/${encodeURIComponent(id)}/reject`,
    jsonRequest('POST', { rejectionReason: rejectionReason.trim() }),
  )
}

export function uploadPaymentEvidence(
  id: string,
  file: File,
  evidenceReference?: string,
): Promise<Odc> {
  const formData = new FormData()
  formData.set('file', file)
  const reference = evidenceReference?.trim()
  if (reference) formData.set('evidenceReference', reference)

  return apiFetch<Odc>(`/api/odcs/${encodeURIComponent(id)}/payment-evidence`, {
    method: 'POST',
    body: formData,
  })
}

export interface RegisterPaymentPayload {
  paymentDate: string
  paymentMethod: string
  paymentReference?: string
  paymentNotes?: string
}

export function registerPayment(
  id: string,
  payload: RegisterPaymentPayload,
): Promise<Odc> {
  return apiFetch<Odc>(
    `/api/odcs/${encodeURIComponent(id)}/payment`,
    jsonRequest('POST', payload),
  )
}

export interface UploadInvoicePayload {
  warehouseEntryDate: string
  invoiceNumber?: string
  invoiceDate?: string
  observations?: string
}

export function uploadInvoice(
  id: string,
  file: File,
  payload: UploadInvoicePayload,
): Promise<Odc> {
  const formData = new FormData()
  formData.set('file', file)
  formData.set('warehouseEntryDate', payload.warehouseEntryDate)
  const invoiceNumber = payload.invoiceNumber?.trim()
  if (invoiceNumber) formData.set('invoiceNumber', invoiceNumber)
  const invoiceDate = payload.invoiceDate?.trim()
  if (invoiceDate) formData.set('invoiceDate', invoiceDate)
  const observations = payload.observations?.trim()
  if (observations) formData.set('observations', observations)

  return apiFetch<Odc>(`/api/odcs/${encodeURIComponent(id)}/invoice`, {
    method: 'POST',
    body: formData,
  })
}
