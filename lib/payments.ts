import { buildBackendUrl } from '@/lib/api'
import { buildRentalOrderLines, type CartItem } from '@/lib/cart'

import { getAuthHeaders, readAuthSession } from '@/lib/auth'

type ApiEnvelope<T> = {
  success: boolean
  status: number
  message: string
  data: T
}

export type RentalOrderItem = {
  id?: string
  quantity: number
  startDate?: string
  endDate?: string
  pricePerDay?: string | number
  subtotal?: string | number
  rentalOrderId?: string
  gearItemId?: string
  gearItem?: {
    id?: string
    name?: string
    category?: string
    brand?: string
    pricePerDay?: string | number
    images?: string[]
    image?: string
  }
}

export type RentalOrder = {
  id: string
  status: string
  totalAmount?: string | number
  createdAt: string
  updatedAt?: string
  customerId?: string
  items?: RentalOrderItem[]
}

export type Payment = {
  id: string
  transactionId: string
  amount: string
  provider: string
  status: string
  paidAt: string | null
  createdAt: string
  rentalOrderId: string
}

export type CreatePaymentResponse = {
  payment: Payment
  checkoutSessionId: string
  checkoutUrl: string
}

type RentalOrderResponse = ApiEnvelope<RentalOrder>
type PaymentResponse = ApiEnvelope<CreatePaymentResponse>

function normalizeHeaders(headers?: HeadersInit) {
  return headers ?? {}
}

export async function createRentalOrder(items: CartItem[], headers?: HeadersInit) {
  const response = await fetch(buildBackendUrl('/api/rentals'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...normalizeHeaders(headers),
    },
    body: JSON.stringify({
      items: buildRentalOrderLines(items),
    }),
  })

  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new Error(message || `Failed to create rental order (${response.status})`)
  }

  return (await response.json()) as RentalOrderResponse
}

export async function createPaymentIntent(rentalOrderId: string, provider: 'STRIPE' = 'STRIPE', headers?: HeadersInit) {
  const response = await fetch(buildBackendUrl('/api/payments/create'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...normalizeHeaders(headers),
    },
    body: JSON.stringify({
      rentalOrderId,
      provider,
    }),
  })

  if (!response.ok) {
    const message = await response.text().catch(() => '')
    throw new Error(message || `Failed to create payment intent (${response.status})`)
  }

  return (await response.json()) as PaymentResponse
}

export async function getUserRentals(userId: string): Promise<RentalOrder[]> {
  const session = readAuthSession()

  if (!session) {
    throw new Error('Please login to view your orders.')
  }

  const response = await fetch(buildBackendUrl(`/api/rentals/user/${userId}`), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      ...getAuthHeaders(session),
    },
    cache: 'no-store',
  })

  if (!response.ok) {
    if (response.status === 404) {
      return []
    }
    let message = ''
    try {
      const errJson = (await response.json()) as Partial<ApiEnvelope<unknown>>
      message = errJson.message || ''
    } catch {
      message = await response.text().catch(() => '')
    }
    throw new Error(message || `Failed to fetch user rentals (${response.status})`)
  }

  const payload = await response.json()
  if (Array.isArray(payload)) {
    return payload as RentalOrder[]
  }
  if (payload && Array.isArray(payload.data)) {
    return payload.data as RentalOrder[]
  }
  return []
}