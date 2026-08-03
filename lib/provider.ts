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
  id?: string
  rentalOrderId?: string
  customerId?: string
  customer?: {
    id?: string
    name?: string
    email?: string
    phone?: string | null
  }
  items?: Array<{
    id?: string
    gearItemId?: string
    gearId?: string
    gearItem?: {
      id?: string
      name?: string
      category?: string
      brand?: string
      pricePerDay?: string | number
      images?: string[]
      image?: string
    }
    quantity?: number
    startDate?: string
    endDate?: string
    pricePerDay?: string | number
    subtotal?: string | number
  }>
  status: ProviderOrderStatus
  createdAt?: string
  updatedAt?: string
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

const PROVIDER_GEAR_API_PATH = '/api/provider/gear'

export async function getProviderInventory() {
  const session = readAuthSession()
  const inventoryPayload = await requestProvider<GearItem[]>(PROVIDER_GEAR_API_PATH, { method: 'GET' }).catch(async (error) => {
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
  const response = await requestProvider<GearItem>(PROVIDER_GEAR_API_PATH, {
    method: 'POST',
    body: JSON.stringify(payload),
  })

  return response.data
}

export async function updateProviderGear(id: string, payload: ProviderGearInput) {
  const response = await requestProvider<GearItem>(`${PROVIDER_GEAR_API_PATH}/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

  return response.data
}

export async function deleteProviderGear(id: string) {
  await requestProvider<unknown>(`${PROVIDER_GEAR_API_PATH}/${id}`, {
    method: 'DELETE',
  })
}

export function normalizeProviderOrders(rawData: any[]): ProviderOrder[] {
  if (!Array.isArray(rawData)) return []

  const ordersMap = new Map<string, ProviderOrder>()

  for (const raw of rawData) {
    if (!raw) continue

    // If raw item already has `items` array, it's a pre-grouped order
    if (Array.isArray(raw.items)) {
      const orderId = raw.rentalOrderId ?? raw.id ?? Math.random().toString()
      const existing = ordersMap.get(orderId)

      const normalizedItems = raw.items.map((i: any) => ({
        id: i.id,
        gearItemId: i.gearItemId ?? i.gearId ?? i.gearItem?.id,
        gearItem: i.gearItem,
        quantity: i.quantity ?? 1,
        startDate: i.startDate,
        endDate: i.endDate,
        pricePerDay: i.pricePerDay ?? i.gearItem?.pricePerDay,
        subtotal: i.subtotal,
      }))

      if (existing) {
        existing.items = [...(existing.items ?? []), ...normalizedItems]
      } else {
        ordersMap.set(orderId, {
          id: orderId,
          rentalOrderId: raw.rentalOrderId ?? raw.id,
          status: raw.status ?? raw.rentalOrder?.status ?? 'PLACED',
          customer: raw.customer ?? raw.rentalOrder?.customer ?? { name: 'Customer', email: '', phone: '' },
          createdAt: raw.createdAt ?? raw.rentalOrder?.createdAt,
          updatedAt: raw.updatedAt ?? raw.rentalOrder?.updatedAt,
          items: normalizedItems,
        })
      }
      continue
    }

    // Otherwise, raw is a flat order-item object containing nested `rentalOrder` and `gearItem`
    const rentalOrder = raw.rentalOrder ?? {}
    const orderId = raw.rentalOrderId ?? rentalOrder.id ?? raw.id ?? Math.random().toString()

    const itemObj = {
      id: raw.id,
      gearItemId: raw.gearItemId ?? raw.gearItem?.id,
      gearItem: raw.gearItem,
      quantity: raw.quantity ?? 1,
      startDate: raw.startDate,
      endDate: raw.endDate,
      pricePerDay: raw.pricePerDay ?? raw.gearItem?.pricePerDay,
      subtotal: raw.subtotal,
    }

    if (ordersMap.has(orderId)) {
      const existing = ordersMap.get(orderId)!
      existing.items?.push(itemObj)
    } else {
      ordersMap.set(orderId, {
        id: orderId,
        rentalOrderId: orderId,
        status: rentalOrder.status ?? raw.status ?? 'PLACED',
        customer: rentalOrder.customer ?? raw.customer ?? {
          name: 'Customer',
          email: '',
          phone: '',
        },
        createdAt: rentalOrder.createdAt ?? raw.createdAt,
        updatedAt: rentalOrder.updatedAt ?? raw.updatedAt,
        items: [itemObj],
      })
    }
  }

  return Array.from(ordersMap.values())
}

export async function getProviderOrders() {
  const response = await requestProvider<any[]>('/api/provider/orders', {
    method: 'GET',
  })

  return normalizeProviderOrders(response.data ?? [])
}

export async function updateProviderOrderStatus(id: string, status: ProviderOrderStatus) {
  const response = await requestProvider<{ id: string; status: ProviderOrderStatus }>(`/api/provider/orders/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })

  return response.data
}
