'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { LoaderCircle, PencilLine, RotateCw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { formatPrice } from '@/lib/gear'
import { deleteProviderGear, getProviderInventory } from '@/lib/provider'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function ProviderGearListingsPage() {
  useDynamicTitle('My Gear Listings')
  const [items, setItems] = useState<Awaited<ReturnType<typeof getProviderInventory>>>([])
  const [isLoading, setIsLoading] = useState(true)
  const [backendError, setBackendError] = useState<string | null>(null)

  const loadItems = async () => {
    setIsLoading(true)
    setBackendError(null)

    try {
      const inventory = await getProviderInventory()
      setItems(inventory)
    } catch (loadError) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const status = (loadError as any)?.status
      if (status === 404) {
        setItems([])
      } else {
        setBackendError(loadError instanceof Error ? loadError.message : 'Unable to load your inventory.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadItems()
  }, [])

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this gear listing?')
    if (!confirmed) {
      return
    }

    setBackendError(null)

    try {
      await deleteProviderGear(id)
      await loadItems()
    } catch (deleteError) {
      setBackendError(deleteError instanceof Error ? deleteError.message : 'Unable to delete listing.')
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Current inventory</p>
            <h1 className="mt-2 text-2xl font-semibold text-foreground">My gear listings</h1>
            <p className="mt-2 text-sm text-foreground/65">Review everything you have published and edit or delete any listing from here.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" className="h-10 rounded-full px-4 text-sm font-semibold">
              <Link href="/dashboard/provider/gear">Add new gear</Link>
            </Button>
            <Button type="button" variant="outline" className="h-10 rounded-full px-4 text-sm font-semibold" onClick={() => void loadItems()}>
              <RotateCw className="mr-2 size-4" />
              Refresh
            </Button>
          </div>
        </div>
      </section>

      {backendError ? <div className="rounded-[1.5rem] border border-destructive/25 bg-destructive/10 p-4 text-sm font-medium text-destructive">{backendError}</div> : null}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-[1.5rem] border border-border bg-card p-8 text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading inventory...
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-border bg-card/70 p-10 text-center">
          <p className="text-lg font-semibold text-foreground">No gear listed yet.</p>
          <p className="mt-2 text-sm text-muted-foreground">Create your first listing to make it visible here.</p>
          <div className="mt-6 flex justify-center">
            <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/dashboard/provider/gear">Create listing</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article key={item.id} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">{item.category}</p>
                  <h2 className="mt-1 text-lg font-semibold text-foreground">{item.name}</h2>
                  <p className="text-sm text-foreground/65">{item.brand}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">Per day</p>
                  <p className="text-lg font-bold text-foreground">৳{formatPrice(item.pricePerDay)}</p>
                </div>
              </div>

              <p className="mt-3 line-clamp-2 text-sm text-foreground/70">{item.description}</p>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-foreground/65">
                <span className="rounded-full bg-muted px-3 py-1">Total: {item.quantityTotal}</span>
                <span className="rounded-full bg-muted px-3 py-1">Available: {item.quantityAvail}</span>
                <span className="rounded-full bg-muted px-3 py-1">Images: {item.images.length}</span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button asChild type="button" variant="outline" className="h-9 rounded-full px-4 text-sm font-semibold">
                  <Link href={`/dashboard/provider/gear?edit=${item.id}`}>
                    <PencilLine className="mr-2 size-4" />
                    Edit
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 rounded-full px-4 text-sm font-semibold text-destructive hover:text-destructive"
                  onClick={() => void handleDelete(item.id)}
                >
                  <Trash2 className="mr-2 size-4" />
                  Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
