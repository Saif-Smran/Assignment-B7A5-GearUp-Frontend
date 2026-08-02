import { buildBackendUrl } from '@/lib/api'

export const GEAR_CATEGORIES = [
  'CYCLING',
  'CAMPING',
  'FITNESS',
  'WATER_SPORTS',
  'WINTER_SPORTS',
  'TEAM_SPORTS',
  'HIKING',
  'CLIMBING',
] as const

export type GearCategory = (typeof GEAR_CATEGORIES)[number]

export type GearReview = {
  rating: number
  comment: string
}

export type GearItem = {
  id: string
  name: string
  description: string
  brand: string
  pricePerDay: string
  quantityTotal: number
  quantityAvail: number
  images: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
  category: GearCategory
  providerId: string
  reviews: GearReview[]
}

export type GearListQuery = {
  category?: string
  minPrice?: string
  maxPrice?: string
  brand?: string
  name?: string
}

type ApiEnvelope<T> = {
  success: boolean
  status: number
  message: string
  data: T
}

async function fetchGearJson<T>(path: string, query?: GearListQuery): Promise<ApiEnvelope<T>> {
  const response = await fetch(buildBackendUrl(path, query), {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  return (await response.json()) as ApiEnvelope<T>
}

export async function getGearItems(query?: GearListQuery) {
  const payload = await fetchGearJson<GearItem[]>('/api/gear', query)
  return payload.data ?? []
}

export async function getGearItem(id: string) {
  const payload = await fetchGearJson<GearItem>(`/api/gear/${id}`)
  return payload.data
}

export async function getGearCategories() {
  const payload = await fetchGearJson<Array<{ category: string }>>('/api/gear/categories')
  return payload.data ?? []
}

export function getPrimaryImage(item: Pick<GearItem, 'images'>) {
  return item.images[0] ?? ''
}

export function formatPrice(pricePerDay: string | number) {
  const value = typeof pricePerDay === 'number' ? pricePerDay : Number(pricePerDay)

  if (Number.isNaN(value)) {
    return pricePerDay.toString()
  }

  return new Intl.NumberFormat('en-IN').format(value)
}