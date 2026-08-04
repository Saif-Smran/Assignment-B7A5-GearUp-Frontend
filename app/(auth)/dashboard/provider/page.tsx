"use client"

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, LoaderCircle, PackageCheck, PackageSearch, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getProviderInventory, getProviderOrders } from '@/lib/provider'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function ProviderDashboardPage() {
  useDynamicTitle('Provider Dashboard')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [inventoryCount, setInventoryCount] = useState(0)
  const [activeOrdersCount, setActiveOrdersCount] = useState(0)

  useEffect(() => {
    const loadOverview = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const [inventory, orders] = await Promise.all([getProviderInventory(), getProviderOrders()])
        setInventoryCount(inventory.length)
        setActiveOrdersCount(orders.filter((order) => !['RETURNED', 'CANCELLED'].includes(order.status)).length)
      } catch (overviewError) {
          const status = (overviewError as any)?.status
          if (status === 404) {
            // Backend route not available — show empty overview instead of an error banner
            setInventoryCount(0)
            setActiveOrdersCount(0)
          } else {
            setError(overviewError instanceof Error ? overviewError.message : 'Unable to load provider overview.')
          }
      } finally {
        setIsLoading(false)
      }
    }

    void loadOverview()
  }, [])

  const cards = useMemo(
    () => [
      {
        label: 'Inventory items',
        value: inventoryCount,
        icon: PackageSearch,
      },
      {
        label: 'Active orders',
        value: activeOrdersCount,
        icon: ShoppingBag,
      },
      {
        label: 'Ready to rent',
        value: Math.max(inventoryCount - activeOrdersCount, 0),
        icon: PackageCheck,
      },
    ],
    [activeOrdersCount, inventoryCount],
  )

  return (
    <div className="space-y-6">
      <div className="rounded-[1.75rem] border border-border bg-card p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Provider dashboard</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Overview</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">
          Manage your rental inventory, confirm incoming orders, and keep fulfillment moving from one workspace.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold">
            <Link href="/dashboard/provider/gear/listings">
              Manage inventory
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
            <Link href="/dashboard/provider/orders">Open orders</Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex min-h-50 items-center justify-center rounded-[1.5rem] border border-border bg-card p-8 text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading provider metrics...
        </div>
      ) : error ? (
        <div className="rounded-[1.5rem] border border-destructive/25 bg-destructive/10 p-4 text-sm font-medium text-destructive">{error}</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <article key={card.label} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
                <div className="inline-flex rounded-xl bg-primary/10 p-2 text-primary">
                  <Icon className="size-4" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">{card.label}</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">{card.value}</p>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}