'use client'

import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import { LoaderCircle, Package, RotateCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { formatPrice, getGearItems } from '@/lib/gear'
import { getProviderInventory, getProviderOrders, updateProviderOrderStatus, type ProviderOrder, type ProviderOrderStatus } from '@/lib/provider'

const statusBadgeClassMap: Record<ProviderOrderStatus, string> = {
  PLACED: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-blue-100 text-blue-900',
  PAID: 'bg-violet-100 text-violet-900',
  PICKED_UP: 'bg-green-100 text-green-900',
  RETURNED: 'bg-slate-200 text-slate-800',
  CANCELLED: 'bg-red-100 text-red-900',
}

import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function ProviderOrdersPage() {
  useDynamicTitle('Provider Orders')
  const [orders, setOrders] = useState<ProviderOrder[]>([])
  const [gearMap, setGearMap] = useState<Record<string, { id: string; name: string; brand?: string; category?: string; pricePerDay?: string | number; images?: string[] }>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)

  const loadOrders = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const [fetchedOrders, inventory, publicGear] = await Promise.all([
        getProviderOrders(),
        getProviderInventory().catch(() => []),
        getGearItems().catch(() => []),
      ])

      const map: Record<string, { id: string; name: string; brand?: string; category?: string; pricePerDay?: string | number; images?: string[] }> = {}
      for (const item of [...inventory, ...publicGear]) {
        if (item && item.id) {
          map[item.id] = item
        }
      }
      setGearMap(map)
      setOrders(fetchedOrders)
    } catch (loadError) {
      const status = (loadError as any)?.status
      if (status === 404) {
        setOrders([])
      } else {
        setError(loadError instanceof Error ? loadError.message : 'Unable to load provider orders.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOrders()
  }, [])

  const statusCounts = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        if (order.status && acc[order.status] !== undefined) {
          acc[order.status] += 1
        }
        return acc
      },
      {
        PLACED: 0,
        CONFIRMED: 0,
        PAID: 0,
        PICKED_UP: 0,
        RETURNED: 0,
        CANCELLED: 0,
      } as Record<ProviderOrderStatus, number>,
    )
  }, [orders])

  const handleStatusChange = async (orderId: string, nextStatus: ProviderOrderStatus) => {
    if (!orderId) {
      toast.error('Cannot update order: order ID missing.')
      return
    }

    setUpdatingOrderId(orderId)
    setError(null)

    try {
      await updateProviderOrderStatus(orderId, nextStatus)
      toast.success('Order status updated successfully.')
      await loadOrders()
    } catch (updateError) {
      const errorMessage = updateError instanceof Error ? updateError.message : 'Unable to update order status.'
      setError(errorMessage)
      toast.error('Failed to update order status', {
        description: errorMessage,
      })
    } finally {
      setUpdatingOrderId(null)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Order fulfillment</p>
            <h1 className="mt-2 text-2xl font-semibold text-foreground">Provider orders</h1>
          </div>
          <Button type="button" variant="outline" className="h-10 rounded-full px-4 text-sm font-semibold" onClick={() => void loadOrders()}>
            <RotateCw className="mr-2 size-4" />
            Refresh
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-xs text-foreground/70">
          <StatusPill label={`PLACED ${statusCounts.PLACED}`} tone="bg-amber-100 text-amber-900" />
          <StatusPill label={`CONFIRMED ${statusCounts.CONFIRMED}`} tone="bg-blue-100 text-blue-900" />
          <StatusPill label={`PAID ${statusCounts.PAID}`} tone="bg-violet-100 text-violet-900" />
          <StatusPill label={`PICKED_UP ${statusCounts.PICKED_UP}`} tone="bg-green-100 text-green-900" />
          <StatusPill label={`RETURNED ${statusCounts.RETURNED}`} tone="bg-slate-200 text-slate-800" />
          <StatusPill label={`CANCELLED ${statusCounts.CANCELLED}`} tone="bg-red-100 text-red-900" />
        </div>
      </section>

      {error ? <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-[1.5rem] border border-border bg-card text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading orders...
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-border bg-card p-7 text-sm text-foreground/70">No provider orders yet.</div>
      ) : (
        <section className="space-y-3">
          {orders.map((order) => {
            const providerActionMap: Partial<Record<ProviderOrderStatus, { label: string; status: ProviderOrderStatus }>> = {
              PLACED: { label: 'Confirm Order', status: 'CONFIRMED' },
              CONFIRMED: { label: 'Mark as Paid', status: 'PAID' },
              PAID: { label: 'Mark as Picked Up', status: 'PICKED_UP' },
              PICKED_UP: { label: 'Mark as Returned', status: 'RETURNED' },
            }
            const providerAction = providerActionMap[order.status]

            const targetOrderId = order.rentalOrderId ?? order.id ?? ''
            const orderIdDisplay = targetOrderId ? targetOrderId.slice(0, 8) : 'N/A'
            const customerName = order.customer?.name ?? 'Customer'
            const customerEmail = order.customer?.email ?? 'No email provided'
            const customerPhone = order.customer?.phone || 'No phone'

            return (
              <article key={targetOrderId || Math.random()} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/60">Order</p>
                    <h2 className="mt-1 text-lg font-semibold text-foreground">#{orderIdDisplay}</h2>
                    <p className="mt-2 text-sm text-foreground/70">{customerName} · {customerEmail}</p>
                    <p className="text-sm text-foreground/65">{customerPhone}</p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClassMap[order.status] ?? 'bg-muted text-foreground'}`}>{order.status ?? 'UNKNOWN'}</span>
                </div>

                {/* Ordered Gear Items */}
                <div className="mt-4 space-y-3 rounded-2xl bg-background p-4">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-foreground/50">Gear Items</p>
                  {(order.items ?? []).map((item, index) => {
                    const gearItemId = item?.gearItemId ?? item?.gearId ?? item?.gearItem?.id
                    const fallbackGear = gearItemId ? gearMap[gearItemId] : undefined
                    const gearName = item?.gearItem?.name ?? fallbackGear?.name ?? (gearItemId ? `Gear Item (${gearItemId.slice(0, 8)})` : `Gear Item #${index + 1}`)
                    const gearBrand = item?.gearItem?.brand ?? fallbackGear?.brand ?? 'GearUp Approved'
                    const gearCategory = item?.gearItem?.category ?? fallbackGear?.category ?? 'EQUIPMENT'
                    const gearPrice = item?.gearItem?.pricePerDay ?? fallbackGear?.pricePerDay ?? item?.pricePerDay
                    const gearImage = item?.gearItem?.image ?? item?.gearItem?.images?.[0] ?? fallbackGear?.images?.[0]

                    return (
                      <div key={`${targetOrderId}:${gearItemId ?? index}:${index}`} className="flex flex-wrap items-center justify-between gap-3 text-sm text-foreground/75">
                        <div className="flex items-center gap-3">
                          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted">
                            {gearImage ? (
                              <Image src={gearImage} alt={gearName} width={48} height={48} className="size-full object-cover" />
                            ) : (
                              <Package className="size-5 text-foreground/40" />
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-foreground text-base">{gearName}</p>
                            <p className="text-xs text-foreground/60">{gearBrand} · <span className="font-medium text-primary">{gearCategory}</span></p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className="font-semibold text-foreground">Qty: {item?.quantity ?? 1}</p>
                          {gearPrice !== undefined && gearPrice !== null ? <p className="text-xs text-foreground/60">৳{formatPrice(gearPrice)} /day</p> : null}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-foreground/60">
                  <p>Created: {order.createdAt ? new Date(order.createdAt).toLocaleString() : 'N/A'}</p>
                  <p>Updated: {order.updatedAt ? new Date(order.updatedAt).toLocaleString() : 'N/A'}</p>
                </div>

                {/* Change Status Control Section */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-foreground/80">Current Status:</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadgeClassMap[order.status] ?? 'bg-muted text-foreground'}`}>
                      {order.status ?? 'PLACED'}
                    </span>

                    <span className="ml-1 text-xs font-medium text-foreground/70">Change to:</span>
                    <select
                      value={order.status ?? 'PLACED'}
                      disabled={updatingOrderId === targetOrderId}
                      onChange={(e) => void handleStatusChange(targetOrderId, e.target.value as ProviderOrderStatus)}
                      className="h-9 rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer disabled:opacity-50"
                    >
                      {(['PLACED', 'CONFIRMED', 'PAID', 'PICKED_UP', 'RETURNED', 'CANCELLED'] as ProviderOrderStatus[]).map((st) => (
                        <option key={st} value={st}>
                          {st} {st === order.status ? '(Current)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {providerAction ? (
                    <Button
                      type="button"
                      className="h-9 rounded-full px-4 text-xs font-semibold"
                      disabled={updatingOrderId === targetOrderId}
                      onClick={() => void handleStatusChange(targetOrderId, providerAction.status)}
                    >
                      {updatingOrderId === targetOrderId ? <LoaderCircle className="mr-2 size-3.5 animate-spin" /> : null}
                      Quick: {providerAction.label}
                    </Button>
                  ) : null}
                </div>
              </article>
            )
          })}
        </section>
      )}
    </div>
  )
}

function StatusPill({ label, tone }: { label: string; tone: string }) {
  return <span className={`rounded-full px-3 py-1 font-semibold ${tone}`}>{label}</span>
}
