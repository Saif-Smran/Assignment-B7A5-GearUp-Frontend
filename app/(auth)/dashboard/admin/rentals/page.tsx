'use client'

import { useEffect, useMemo, useState } from 'react'
import { LoaderCircle, RefreshCw, ReceiptText } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getAdminRentals, type AdminRental } from '@/lib/admin'

const statusBadgeClassMap: Record<string, string> = {
  PLACED: 'bg-amber-100 text-amber-900',
  CONFIRMED: 'bg-blue-100 text-blue-900',
  PAID: 'bg-violet-100 text-violet-900',
  PICKED_UP: 'bg-green-100 text-green-900',
  RETURNED: 'bg-slate-200 text-slate-800',
  CANCELLED: 'bg-red-100 text-red-900',
}

import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function AdminRentalsPage() {
  useDynamicTitle('Rental Management')
  const [rentals, setRentals] = useState<AdminRental[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadRentals = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const fetchedRentals = await getAdminRentals()
      setRentals(fetchedRentals)
    } catch (loadError) {
      const errorMessage = loadError instanceof Error ? loadError.message : 'Unable to load rentals.'
      setError(errorMessage)
      toast.error('Failed to load rental ledger', { description: errorMessage })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadRentals()
  }, [])

  const activeCount = useMemo(() => rentals.filter((rental) => !['RETURNED', 'CANCELLED'].includes(rental.status)).length, [rentals])

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Admin rentals</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Rental ledger</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">Track every rental returned by the admin rentals endpoint, including customer details, items, and fulfillment status.</p>
          </div>

          <Button type="button" variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold" onClick={() => void loadRentals()}>
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-foreground/65">
          <span className="rounded-full bg-muted px-3 py-1">Total {rentals.length}</span>
          <span className="rounded-full bg-muted px-3 py-1">Active {activeCount}</span>
          <span className="rounded-full bg-muted px-3 py-1">Closed {rentals.length - activeCount}</span>
        </div>
      </section>

      {error ? <div className="rounded-[1.5rem] border border-destructive/25 bg-destructive/10 p-4 text-sm font-medium text-destructive">{error}</div> : null}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-[1.5rem] border border-border bg-card text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading rentals...
        </div>
      ) : rentals.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-border bg-card p-10 text-center">
          <ReceiptText className="mx-auto size-10 text-primary" />
          <h2 className="mt-4 text-2xl font-semibold text-foreground">No rentals found</h2>
          <p className="mt-2 text-sm text-foreground/60">When rental records arrive from the backend, they will appear here.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {rentals.map((rental) => {
            const rentalIdDisplay = rental.id ? rental.id.slice(0, 8) : 'N/A'
            const customerName = rental.customer?.name ?? 'Customer'
            const customerEmail = rental.customer?.email ?? 'No email provided'
            const customerPhone = rental.customer?.phone || 'No phone'

            return (
              <article key={rental.id ?? Math.random()} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/60">Rental</p>
                    <h2 className="mt-1 text-lg font-semibold text-foreground">#{rentalIdDisplay}</h2>
                    <p className="mt-2 text-sm text-foreground/70">{customerName} · {customerEmail}</p>
                    <p className="text-sm text-foreground/65">{customerPhone}</p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClassMap[rental.status] ?? 'bg-muted text-foreground'}`}>{rental.status ?? 'UNKNOWN'}</span>
                </div>

                <div className="mt-4 space-y-2 rounded-2xl bg-background p-4">
                  {(rental.items ?? []).map((item, index) => {
                    const gearName = item?.gearItem?.name ?? `Gear item #${index + 1}`
                    const gearBrand = item?.gearItem?.brand ?? 'N/A'
                    const gearCategory = item?.gearItem?.category ?? 'Gear'
                    const gearPrice = item?.gearItem?.pricePerDay

                    return (
                      <div key={`${rental.id ?? index}:${gearName}:${index}`} className="flex flex-wrap items-center justify-between gap-2 text-sm text-foreground/75">
                        <div>
                          <p className="font-semibold text-foreground">{gearName}</p>
                          <p className="text-xs text-foreground/60">{gearBrand} · {gearCategory}</p>
                        </div>
                        <div className="text-right">
                          <p>Qty: {item?.quantity ?? 1}</p>
                          {gearPrice !== undefined && gearPrice !== null ? <p>৳{gearPrice} /day</p> : null}
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-foreground/60">
                  <p>Created: {rental.createdAt ? new Date(rental.createdAt).toLocaleString() : 'N/A'}</p>
                  <p>Updated: {rental.updatedAt ? new Date(rental.updatedAt).toLocaleString() : 'N/A'}</p>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}