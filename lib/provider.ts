import { buildBackendUrl } from '@/lib/api'
import { getAuthHeaders, readAuthSession } from '@/lib/auth'
import type { GearCategory, GearItem } from '@/lib/gear'

type ApiEnvelope<T> = {
  success: boolean
  status: number
  message: string
  data: T
}

export type ProviderGearInput = {
  name: string
  description: string
  brand: string
  category: GearCategory
  pricePerDay: number
  quantityTotal: number
  images: string[]
}

export type ProviderOrderStatus = 'PLACED' | 'CONFIRMED' | 'PAID' | 'PICKED_UP' | 'RETURNED' | 'CANCELLED'

export type ProviderOrder = {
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
  status: ProviderOrderStatus
  createdAt: string
  updatedAt: string
}

async function parseErrorMessage(response: Response) {
  try {
    const payload = (await response.json()) as Partial<ApiEnvelope<unknown>>
    if (payload.message) {
      return payload.message
    }
  } catch {
    // no-op: fall back to generic status message
  }

  return `Request failed with status ${response.status}`
}

async function requestProvider<T>(path: string, init?: RequestInit): Promise<ApiEnvelope<T>> {
  const session = readAuthSession()

  if (!session) {
    throw new Error('Please login as a provider to continue.')
  }

  const response = await fetch(buildBackendUrl(path), {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...getAuthHeaders(session),
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  })

  if (!response.ok) {
    // try to parse JSON payload and attach it to the thrown error for richer client handling
    let payload: Partial<ApiEnvelope<unknown>> | null = null
    try {
      payload = (await response.json()) as Partial<ApiEnvelope<unknown>>
    } catch {
      // ignore
    }

    const message = (payload && payload.message) || `Request failed with status ${response.status}`
    const err = new Error(message)
    ;(err as any).status = response.status
    ;(err as any).payload = payload
    throw err
  }

  return (await response.json()) as ApiEnvelope<T>
}

function getProviderApiPath(path: string) {
  return path.startsWith('/api/provider/gear') ? path : `/api/provider/gear${path.startsWith('/') ? path : `/${path}`}`
}

export async function getProviderInventory() {
  const session = readAuthSession()
  const inventoryPayload = await requestProvider<GearItem[]>(getProviderApiPath(''), { method: 'GET' }).catch(async (error) => {
    // Fallback for APIs that do not expose a provider-only listing endpoint yet.
    if (error instanceof Error && error.message.includes('status 404')) {
      const allGear = await requestProvider<GearItem[]>('/api/gear', { method: 'GET' })
      const providerId = session?.user.id ?? ''
      return {
        ...allGear,
        data: (allGear.data ?? []).filter((item) => item.providerId === providerId),
      }
    }

    throw error
  })

  return inventoryPayload.data ?? []
}

export async function createProviderGear(payload: ProviderGearInput) {
  const response = await requestProvider<GearItem>(getProviderApiPath(''), {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return response.data
}

export async function updateProviderGear(id: string, payload: ProviderGearInput) {
  const response = await requestProvider<GearItem>(getProviderApiPath(id), {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

  return response.data
}

export async function deleteProviderGear(id: string) {
  await requestProvider<unknown>(getProviderApiPath(id), {
    method: 'DELETE',
  })
}

export async function getProviderOrders() {
  const response = await requestProvider<ProviderOrder[]>('/api/provider/orders', {
    method: 'GET',
  })

  return response.data ?? []
}

export async function updateProviderOrderStatus(id: string, status: ProviderOrderStatus) {
  const response = await requestProvider<{ id: string; status: ProviderOrderStatus }>(`/api/provider/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

  return response.data
}
