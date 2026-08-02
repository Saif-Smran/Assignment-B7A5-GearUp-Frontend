import { buildBackendUrl } from '@/lib/api'
import { getAuthHeaders, readAuthSession } from '@/lib/auth'

type ApiEnvelope<T> = {
  success: boolean
  status: number
  message: string
  data: T
}

export const USER_STATUSES = ['ACTIVE', 'BLOCKED'] as const
export type UserStatus = (typeof USER_STATUSES)[number]

export type AdminUser = {
  id: string
  email: string
  name: string
  role: string
  phone: string
  status: UserStatus
  createdAt: string
  updatedAt: string
}

export type AdminUserStatusUpdateResponse = {
  id: string
  status: UserStatus
}

export type AdminGearReview = {
  rating: number
  comment: string
}

export type AdminGearItem = {
  id: string
  name: string
  category: string
  brand: string
  pricePerDay: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  reviews: AdminGearReview[]
}

export type AdminRental = {
  id: string
  customerId: string
  customer: {
    name: string
    email: string
    phone: string
  }
  items: Array<{
    gearItem: {
      name: string
      category: string
      brand: string
      pricePerDay: string
    }
    quantity: number
  }>
  status: string
  createdAt: string
  updatedAt: string
}

async function requestAdmin<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const session = readAuthSession()

  if (!session) {
    throw new Error('Please login as an admin to continue.')
  }

  const response = await fetch(buildBackendUrl(path), {
    ...init,
    method: init?.method ?? 'GET',
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...getAuthHeaders(session),
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  })

  if (!response.ok) {
    let payload: Partial<ApiEnvelope<unknown>> | null = null

    try {
      payload = (await response.json()) as Partial<ApiEnvelope<unknown>>
    } catch {
      // ignore parse failures and fall back to the HTTP status
    }

    const message = payload?.message || `Request failed with status ${response.status}`
    const error = new Error(message)
    ;(error as any).status = response.status
    throw error
  }

  return (await response.json()) as ApiEnvelope<T>
}

export async function getAdminUsers() {
  try {
    const response = await requestAdmin<AdminUser[]>('/api/admin/users', { method: 'GET' })
    return response.data ?? []
  } catch (error) {
    if ((error as any)?.status === 404) {
      return []
    }

    throw error
  }
}

export async function getAdminGear() {
  try {
    const response = await requestAdmin<AdminGearItem[]>('/api/admin/gear', { method: 'GET' })
    return response.data ?? []
  } catch (error) {
    if ((error as any)?.status === 404) {
      return []
    }

    throw error
  }
}

export async function getAdminRentals() {
  try {
    const response = await requestAdmin<AdminRental[]>('/api/admin/rentals', { method: 'GET' })
    return response.data ?? []
  } catch (error) {
    if ((error as any)?.status === 404) {
      return []
    }

    throw error
  }
}

export async function updateAdminUserStatus(id: string, status: UserStatus) {
  const response = await requestAdmin<AdminUserStatusUpdateResponse>(`/api/admin/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

  return response.data
}