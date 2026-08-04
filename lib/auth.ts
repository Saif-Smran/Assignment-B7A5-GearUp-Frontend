export type AuthUser = {
  id: string
  name: string
  email: string
  role?: string
  status?: string
  phone?: string | null
  createdAt?: string
  updatedAt?: string
}

export type AuthSession = {
  user: AuthUser
  accessToken: string
  refreshToken?: string
}

export type RegisterPayload = {
  name: string
  email: string
  password: string
  phone?: string
  role: string
}

export type LoginPayload = {
  email: string
  password: string
}

export type UpdateProfilePayload = {
  name: string
  email: string
  phone?: string
}

const AUTH_STORAGE_KEY = 'gearup-auth-session'
const AUTH_CHANGE_EVENT = 'gearup-auth-change'
const AUTH_API_BASE_URL = (
  process.env.NEXT_PUBLIC_AUTH_API_BASE_URL ??
  process.env.NEXT_PUBLIC_BACKEND_URL ??
  process.env.BACKEND_URL ??
  'https://b7-a4.vercel.app'
).replace(/\/$/, '')
const AUTH_ROLE_COOKIE = 'gearup-auth-role'
const AUTH_PRESENT_COOKIE = 'gearup-auth-present'
const AUTH_COOKIE_MAX_AGE = 60 * 60 * 24 * 30

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function readString(value: unknown): string | undefined {
  if (typeof value === 'number') {
    return String(value)
  }
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function readUser(candidate: unknown): AuthUser | null {
  if (!isRecord(candidate)) {
    return null
  }

  const id = readString(candidate.id) ?? readString(candidate._id) ?? readString(candidate.userId)
  const name = readString(candidate.name) ?? readString(candidate.username) ?? readString(candidate.fullName)
  const email = readString(candidate.email)

  if (!id || !name || !email) {
    return null
  }

  return {
    id,
    name,
    email,
    role: readString(candidate.role),
    status: readString(candidate.status),
    phone: readString(candidate.phone) ?? null,
    createdAt: readString(candidate.createdAt),
    updatedAt: readString(candidate.updatedAt),
  }
}

function readTokens(candidate: unknown): { accessToken?: string; refreshToken?: string } {
  if (!isRecord(candidate)) {
    return {}
  }

  const tokenContainer = isRecord(candidate.tokens) ? candidate.tokens : isRecord(candidate.data) ? candidate.data : candidate

  return {
    accessToken:
      readString(tokenContainer.accessToken) ??
      readString(tokenContainer.token) ??
      readString(candidate.accessToken) ??
      readString(candidate.token),
    refreshToken:
      readString(tokenContainer.refreshToken) ??
      readString(tokenContainer.refresh_token) ??
      readString(candidate.refreshToken) ??
      readString(candidate.refresh_token),
  }
}

function extractSession(data: unknown, fallbackUser?: AuthUser | null): AuthSession | null {
  if (!isRecord(data)) {
    return null
  }

  const user = readUser(data.user) ?? readUser(data.data) ?? readUser(data.profile) ?? readUser(data.account) ?? readUser(data)
  const resolvedUser = user ?? fallbackUser ?? null
  const tokens = readTokens(data)

  if (!resolvedUser || !tokens.accessToken) {
    return null
  }

  return {
    user: resolvedUser,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  }
}

function getMessageFromResponse(data: unknown, fallback: string) {
  if (isRecord(data)) {
    return readString(data.message) ?? readString(data.error) ?? fallback
  }

  return fallback
}

function buildAuthUrl(path: string) {
  return AUTH_API_BASE_URL ? `${AUTH_API_BASE_URL}${path}` : path
}

function writeCookie(name: string, value: string, maxAge = AUTH_COOKIE_MAX_AGE) {
  if (typeof document === 'undefined') {
    return
  }

  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; samesite=lax`
}

function clearCookie(name: string) {
  if (typeof document === 'undefined') {
    return
  }

  document.cookie = `${name}=; path=/; max-age=0; samesite=lax`
}

function syncAuthCookies(session: AuthSession | null) {
  if (!session) {
    clearCookie(AUTH_ROLE_COOKIE)
    clearCookie(AUTH_PRESENT_COOKIE)
    return
  }

  writeCookie(AUTH_ROLE_COOKIE, (session.user.role ?? 'CUSTOMER').toUpperCase())
  writeCookie(AUTH_PRESENT_COOKIE, '1')
}

export function getRoleLandingPath(role?: string) {
  switch ((role ?? 'CUSTOMER').toUpperCase()) {
    case 'ADMIN':
      return '/dashboard/admin'
    case 'PROVIDER':
      return '/dashboard/provider'
    default:
      return '/dashboard'
  }
}

async function requestJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })

  const contentType = response.headers.get('content-type') ?? ''
  const body = contentType.includes('application/json') ? await response.json().catch(() => null) : await response.text().catch(() => '')

  if (!response.ok) {
    throw new Error(getMessageFromResponse(body, `Request failed with status ${response.status}`))
  }

  return body as T
}

export function readAuthSession(): AuthSession | null {
  if (typeof window === 'undefined') {
    return null
  }

  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)

  if (!raw) {
    return null
  }

  try {
    const parsed = JSON.parse(raw) as unknown
    const session = extractSession(parsed)

    return session
  } catch {
    return null
  }
}

export function writeAuthSession(session: AuthSession) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  syncAuthCookies(session)
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function clearAuthSession() {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.removeItem(AUTH_STORAGE_KEY)
  syncAuthCookies(null)
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT))
}

export function getAuthHeaders(session: AuthSession | null): Record<string, string> {
  const headers: Record<string, string> = {}

  if (session?.accessToken) {
    headers.Authorization = `Bearer ${session.accessToken}`
  }

  return headers
}

export async function loginUser(payload: LoginPayload) {
  const response = await requestJson<unknown>(buildAuthUrl('/api/auth/login'), {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  const session = extractSession(response)

  if (!session) {
    throw new Error('Login succeeded but the response did not include a usable session.')
  }

  return session
}

export async function registerUser(payload: RegisterPayload) {
  const response = await requestJson<unknown>(buildAuthUrl('/api/auth/register'), {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  const user = readUser(isRecord(response) ? response.data : null) ?? readUser(response)

  if (!user) {
    throw new Error('Registration succeeded but the response did not include a usable user.')
  }

  return user
}

export async function refreshAccessToken(refreshToken: string, fallbackUser?: AuthUser | null) {
  const response = await requestJson<unknown>(buildAuthUrl('/api/auth/refresh-token'), {
    method: 'POST',
    body: JSON.stringify({ refreshToken }),
  })

  const session = extractSession(response, fallbackUser)

  if (!session) {
    throw new Error('Token refresh did not return a usable session.')
  }

  return session
}

export async function fetchCurrentUser(session: AuthSession) {
  const response = await requestJson<unknown>(buildAuthUrl('/api/auth/me'), {
    method: 'GET',
    headers: {
      ...getAuthHeaders(session),
    },
  })

  const user = readUser(response) ?? readUser(isRecord(response) ? response.user : null) ?? readUser(isRecord(response) ? response.data : null)

  if (!user) {
    throw new Error('The profile response did not contain a user object.')
  }

  return user
}

export async function updateCurrentUser(session: AuthSession, payload: UpdateProfilePayload) {
  const response = await requestJson<unknown>(buildAuthUrl('/api/auth/me'), {
    method: 'PUT',
    headers: {
      ...getAuthHeaders(session),
    },
    body: JSON.stringify(payload),
  })

  const user = readUser(response) ?? readUser(isRecord(response) ? response.user : null) ?? readUser(isRecord(response) ? response.data : null)

  if (!user) {
    throw new Error('The profile update response did not contain a user object.')
  }

  return user
}

export { AUTH_CHANGE_EVENT }