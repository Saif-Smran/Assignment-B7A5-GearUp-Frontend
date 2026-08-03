'use client'

import { useEffect, useMemo, useState } from 'react'
import { LoaderCircle, RotateCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/gear'
import { getProviderOrders, updateProviderOrderStatus, type ProviderOrder, type ProviderOrderStatus } from '@/lib/provider'

const statusBadgeClassMap: Record<ProviderOrderStatus, string> = {
  PLACED: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-blue-100 text-blue-900',
  PAID: 'bg-violet-100 text-violet-900',
  PICKED_UP: 'bg-green-100 text-green-900',
  RETURNED: 'bg-slate-200 text-slate-800',
  CANCELLED: 'bg-red-100 text-red-900',
}

export default function ProviderOrdersPage() {
  const [orders, setOrders] = useState<ProviderOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)

  const loadOrders = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const fetchedOrders = await getProviderOrders()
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
        acc[order.status] += 1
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
            const providerAction =
              order.status === 'PLACED' ? { label: 'Confirm', status: 'CONFIRMED' as const } : order.status === 'PAID' ? { label: 'Mark Picked Up', status: 'PICKED_UP' as const } : null

            return (
              <article key={order.id} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/60">Order</p>
                    <h2 className="mt-1 text-lg font-semibold text-foreground">#{order.id.slice(0, 8)}</h2>
                    <p className="mt-2 text-sm text-foreground/70">{order.customer.name} · {order.customer.email}</p>
                    <p className="text-sm text-foreground/65">{order.customer.phone || 'No phone'}</p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClassMap[order.status]}`}>{order.status}</span>
                </div>

                <div className="mt-4 space-y-2 rounded-2xl bg-background p-4">
                  {order.items.map((item, index) => (
                    <div key={`${order.id}:${item.gearItem.name}:${index}`} className="flex flex-wrap items-center justify-between gap-2 text-sm text-foreground/75">
                      <div>
                        <p className="font-semibold text-foreground">{item.gearItem.name}</p>
                        <p className="text-xs text-foreground/60">{item.gearItem.brand} · {item.gearItem.category}</p>
                      </div>
                      <div className="text-right">
                        <p>Qty: {item.quantity}</p>
                        <p>৳{formatPrice(item.gearItem.pricePerDay)} /day</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-foreground/60">
                  <p>Created: {new Date(order.createdAt).toLocaleString()}</p>
                  <p>Updated: {new Date(order.updatedAt).toLocaleString()}</p>
                </div>

                {providerAction ? (
                  <div className="mt-4">
                    <Button
                      type="button"
                      className="h-10 rounded-full px-4 text-sm font-semibold"
                      disabled={updatingOrderId === order.id}
                      onClick={() => void handleStatusChange(order.id, providerAction.status)}
                    >
                      {updatingOrderId === order.id ? <LoaderCircle className="mr-2 size-4 animate-spin" /> : null}
                      {providerAction.label}
                    </Button>
                  </div>
                ) : null}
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
