// VITE_API_URL may be the server root or the full /api/v1 base (as in client/.env.example).
const RAW_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '')
const BASE_URL = /\/api\/v1$/.test(RAW_BASE) ? RAW_BASE : `${RAW_BASE}/api/v1`

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

const DEFAULT_MESSAGES = {
  400: 'Some of the details you entered are not valid.',
  401: 'Your session has expired. Please sign in again.',
  403: 'You do not have permission to perform this action.',
  404: 'We could not find what you were looking for.',
  409: 'This conflicts with an existing record.',
  500: 'Something went wrong on our side. Please try again shortly.',
}

async function request(path, { method = 'GET', body, token, signal } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Unable to reach the SwiftParcel server. Check your connection and try again.', 0)
  }

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    // A 401 on an authenticated request means the session is no longer valid (EC-F006-03).
    if (response.status === 401 && token && unauthorizedHandler) unauthorizedHandler()
    const message = data?.message || DEFAULT_MESSAGES[response.status] || 'Request failed. Please try again.'
    throw new ApiError(message, response.status, data?.errors)
  }

  return data
}

// Server envelope is { success, data }; list responses add { count }.
const unwrap = (envelope) => envelope?.data
const unwrapList = (envelope) => (Array.isArray(envelope?.data) ? envelope.data : [])

export async function register({ name, email, password, phone }) {
  const body = { name, email, password }
  if (phone) body.phone = phone
  return unwrap(await request('/auth/register', { method: 'POST', body }))
}

export async function login(email, password) {
  const data = await request('/auth/login', { method: 'POST', body: { email, password } })
  if (!data?.token) throw new ApiError('Login succeeded but no session token was returned.', 500)
  return { token: data.token, customer: data.customer ?? null }
}

export async function getHubs({ signal } = {}) {
  return unwrapList(await request('/hubs', { signal }))
}

export async function toggleHub(token, hubId) {
  return unwrap(await request(`/hubs/${encodeURIComponent(hubId)}`, { method: 'PATCH', token }))
}

export async function bookParcel(token, parcel) {
  return unwrap(await request('/parcels', { method: 'POST', body: parcel, token }))
}

export async function getMyParcels(token, { signal } = {}) {
  return unwrapList(await request('/parcels/my', { token, signal }))
}

export async function cancelParcel(token, parcelId) {
  return unwrap(await request(`/parcels/${encodeURIComponent(parcelId)}/cancel`, { method: 'PATCH', token }))
}

// `status` is optional: when omitted the server advances the parcel by exactly one step.
export async function advanceParcelStatus(token, parcelId, status) {
  return unwrap(
    await request(`/parcels/${encodeURIComponent(parcelId)}/status`, {
      method: 'PATCH',
      body: status ? { status } : undefined,
      token,
    }),
  )
}

// Admin endpoints return the full envelope (data plus total/pages).
export const adminGet = (token, path, signal) => request(`/admin/${path}`, { token, signal })
export const adminSend = (token, method, path, body) => request(`/admin/${path}`, { method, token, body })
