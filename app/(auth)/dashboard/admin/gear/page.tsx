'use client'

import { useEffect, useMemo, useState } from 'react'
import { LoaderCircle, RefreshCw, Package2, Star } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/gear'
import { getAdminGear, type AdminGearItem } from '@/lib/admin'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function AdminGearPage() {
  useDynamicTitle('Gear Catalog Admin')
  const [items, setItems] = useState<AdminGearItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadGear = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const fetchedItems = await getAdminGear()
      setItems(fetchedItems)
    } catch (loadError) {
      const errorMessage = loadError instanceof Error ? loadError.message : 'Unable to load gear.'
      setError(errorMessage)
      toast.error('Failed to load gear catalog', { description: errorMessage })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadGear()
  }, [])

  const activeCount = useMemo(() => items.filter((item) => item.isActive).length, [items])

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Admin gear</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Catalog inventory</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">Review live gear records, including active state, pricing, category, and review count.</p>
          </div>

          <Button type="button" variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold" onClick={() => void loadGear()}>
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-foreground/65">
          <span className="rounded-full bg-muted px-3 py-1">Total {items.length}</span>
          <span className="rounded-full bg-muted px-3 py-1">Active {activeCount}</span>
          <span className="rounded-full bg-muted px-3 py-1">Inactive {items.length - activeCount}</span>
        </div>
      </section>

      {error ? <div className="rounded-[1.5rem] border border-destructive/25 bg-destructive/10 p-4 text-sm font-medium text-destructive">{error}</div> : null}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-[1.5rem] border border-border bg-card text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading gear...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-border bg-card p-10 text-center">
          <Package2 className="mx-auto size-10 text-primary" />
          <h2 className="mt-4 text-2xl font-semibold text-foreground">No gear records</h2>
          <p className="mt-2 text-sm text-foreground/60">Once gear items exist in the backend, they will appear here for review.</p>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {items.map((item) => {
            const reviewCount = item.reviews.length
            const averageRating = reviewCount > 0 ? item.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount : 0

            return (
              <article key={item.id} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">{item.category}</p>
                    <h2 className="mt-1 text-lg font-semibold text-foreground">{item.name}</h2>
                    <p className="text-sm text-foreground/65">{item.brand}</p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.isActive ? 'bg-emerald-100 text-emerald-900' : 'bg-slate-200 text-slate-800'}`}>
                    {item.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <InfoPill label="Price / day" value={`৳${formatPrice(item.pricePerDay)}`} />
                  <InfoPill label="Reviews" value={String(reviewCount)} />
                  <InfoPill label="Average" value={reviewCount > 0 ? averageRating.toFixed(1) : 'N/A'} icon={<Star className="size-3.5" />} />
                </div>

                <div className="mt-4 space-y-2 rounded-2xl bg-background p-4 text-sm text-foreground/70">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/55">Latest review snapshot</p>
                  {item.reviews.length > 0 ? (
                    item.reviews.slice(0, 2).map((review, index) => (
                      <div key={`${item.id}:${index}`} className="rounded-xl bg-muted/70 p-3">
                        <p className="text-sm font-semibold text-foreground">Rating {review.rating}/5</p>
                        <p className="mt-1 text-sm text-foreground/65">{review.comment}</p>
                      </div>
                    ))
                  ) : (
                    <p>No reviews yet.</p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}

function InfoPill({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-muted/60 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        {icon}
        {value}
      </p>
    </div>
  )
}