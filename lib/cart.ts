'use client'

export type CartItem = {
  gearId: string
  name: string
  brand: string
  category: string
  image: string
  pricePerDay: string
  quantity: number
  startDate: string
  endDate: string
  availableQuantity: number
  addedAt: string
}

export type RentalOrderLine = {
  gearItemId: string
  quantity: number
  startDate: string
  endDate: string
}

const CART_STORAGE_KEY = 'gearup-cart-items'
const CART_CHANGE_EVENT = 'gearup-cart-change'

function isBrowser() {
  return typeof window !== 'undefined'
}

function readJson(value: string | null) {
  if (!value) {
    return [] as CartItem[]
  }

  try {
    const parsed = JSON.parse(value) as unknown
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

function writeJson(items: CartItem[]) {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event(CART_CHANGE_EVENT))
}

export function readCartItems() {
  if (!isBrowser()) {
    return [] as CartItem[]
  }

  return readJson(window.localStorage.getItem(CART_STORAGE_KEY))
}

export function writeCartItems(items: CartItem[]) {
  writeJson(items)
}

export function clearCart() {
  if (!isBrowser()) {
    return
  }

  window.localStorage.removeItem(CART_STORAGE_KEY)
  window.dispatchEvent(new Event(CART_CHANGE_EVENT))
}

export function subscribeCartChanges(listener: () => void) {
  if (!isBrowser()) {
    return () => undefined
  }

  window.addEventListener('storage', listener)
  window.addEventListener(CART_CHANGE_EVENT, listener)

  return () => {
    window.removeEventListener('storage', listener)
    window.removeEventListener(CART_CHANGE_EVENT, listener)
  }
}

export function getCartKey(item: Pick<CartItem, 'gearId' | 'startDate' | 'endDate'>) {
  return `${item.gearId}:${item.startDate}:${item.endDate}`
}

export function mergeCartItem(items: CartItem[], nextItem: CartItem) {
  const cartKey = getCartKey(nextItem)
  const currentIndex = items.findIndex((item) => getCartKey(item) === cartKey)

  if (currentIndex === -1) {
    return [...items, nextItem]
  }

  const nextItems = [...items]
  nextItems[currentIndex] = {
    ...nextItems[currentIndex],
    quantity: nextItems[currentIndex].quantity + nextItem.quantity,
    addedAt: nextItem.addedAt,
  }

  return nextItems
}

export function addItemToCart(item: Omit<CartItem, 'addedAt'>) {
  if (!isBrowser()) {
    return [] as CartItem[]
  }

  const nextItems = mergeCartItem(readCartItems(), {
    ...item,
    addedAt: new Date().toISOString(),
  })

  writeJson(nextItems)
  return nextItems
}

export function removeCartItem(gearId: string, startDate: string, endDate: string) {
  const nextItems = readCartItems().filter((item) => getCartKey(item) !== `${gearId}:${startDate}:${endDate}`)
  writeJson(nextItems)
  return nextItems
}

export function updateCartQuantity(gearId: string, startDate: string, endDate: string, quantity: number) {
  const nextItems = readCartItems().map((item) => {
    if (getCartKey(item) !== `${gearId}:${startDate}:${endDate}`) {
      return item
    }

    return {
      ...item,
      quantity: Math.max(1, quantity),
    }
  })

  writeJson(nextItems)
  return nextItems
}

export function calculateRentalDays(startDate: string, endDate: string) {
  const start = new Date(startDate)
  const end = new Date(endDate)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 1
  }

  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(1, diff)
}

export function calculateSubtotal(item: Pick<CartItem, 'pricePerDay' | 'quantity' | 'startDate' | 'endDate'>) {
  const price = Number(item.pricePerDay)
  const days = calculateRentalDays(item.startDate, item.endDate)

  if (Number.isNaN(price)) {
    return 0
  }

  return price * days * item.quantity
}

export function calculateCartTotal(items: CartItem[]) {
  return items.reduce((total, item) => total + calculateSubtotal(item), 0)
}

export function buildRentalOrderLines(items: CartItem[]): RentalOrderLine[] {
  return items.map((item) => ({
    gearItemId: item.gearId,
    quantity: item.quantity,
    startDate: item.startDate,
    endDate: item.endDate,
  }))
}