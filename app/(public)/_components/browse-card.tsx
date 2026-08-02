'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, CalendarDays, CircleGauge, ShoppingCart, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { addItemToCart, calculateRentalDays } from '@/lib/cart'
import { formatPrice, type GearItem } from '@/lib/gear'
import { toast } from 'sonner'

type BrowseCardProps = {
  item: GearItem
  startDate: string
  endDate: string
}

export default function BrowseCard({ item, startDate, endDate }: BrowseCardProps) {
  const canAddToCart = Boolean(startDate && endDate && item.quantityAvail > 0)
  const rentalDays = startDate && endDate ? calculateRentalDays(startDate, endDate) : 0
  const subtotal = canAddToCart ? Number(item.pricePerDay) * rentalDays : 0

  const handleAddToCart = () => {
    if (!canAddToCart) {
      toast.info('Select start and end dates first.')
      return
    }

    addItemToCart({
      gearId: item.id,
      name: item.name,
      brand: item.brand,
      category: item.category,
      image: item.images[0] ?? '',
      pricePerDay: item.pricePerDay,
      quantity: 1,
      startDate,
      endDate,
      availableQuantity: item.quantityAvail,
    })

    toast.success(`${item.name} added to your cart.`)
  }

  return (
    <article className="group overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {item.images[0] ? (
          <Image
            src={item.images[0]}
            alt={item.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,_rgba(176,47,0,0.18),_rgba(19,27,46,0.9))]" />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <span className="rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground backdrop-blur">
            {item.category}
          </span>
          <span className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur ${item.quantityAvail > 0 ? 'bg-emerald-500/15 text-emerald-50' : 'bg-slate-500/15 text-slate-100'}`}>
            {item.quantityAvail > 0 ? 'Available' : 'Reserved'}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">{item.brand}</p>
            <h3 className="mt-1 text-2xl font-semibold leading-tight">{item.name}</h3>
          </div>

          <Button asChild size="icon" className="h-11 w-11 rounded-full bg-white text-foreground hover:bg-white/95">
            <Link href={`/browse/${item.id}`} aria-label={`View ${item.name}`}>
              <ArrowRight size={18} />
            </Link>
          </Button>
        </div>
      </div>

      <div className="space-y-4 p-5">
        <p className="min-h-14 text-sm leading-6 text-muted-foreground">{item.description}</p>

        <div className="grid gap-3 rounded-2xl bg-muted/60 p-4 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Price / day</p>
            <p className="mt-1 text-xl font-bold text-foreground">৳{formatPrice(item.pricePerDay)}</p>
          </div>

          <div className="sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Inventory</p>
            <p className="mt-1 text-sm font-medium text-foreground">{item.quantityAvail}/{item.quantityTotal} left</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Star size={14} className="text-primary" />
            {item.reviews.length} review{item.reviews.length === 1 ? '' : 's'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CircleGauge size={14} className="text-primary" />
            {item.quantityAvail > 0 ? 'Ready to rent' : 'Unavailable'}
          </span>
        </div>

        {/* <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground/70">
            <span className="inline-flex items-center gap-2 font-medium text-foreground">
              <CalendarDays size={14} className="text-primary" />
              Rental window
            </span>
            <p className="mt-1 text-sm text-foreground/60">{startDate && endDate ? `${rentalDays} day${rentalDays === 1 ? '' : 's'}` : 'Pick dates in the sidebar'}</p>
          </div>

          <div className="rounded-2xl border border-border bg-background px-4 py-3 text-sm text-foreground/70">
            <span className="inline-flex items-center gap-2 font-medium text-foreground">
              <ShoppingCart size={14} className="text-primary" />
              Estimated subtotal
            </span>
            <p className="mt-1 text-sm text-foreground/60">৳{subtotal.toLocaleString('en-IN')}</p>
          </div>
        </div> */}

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="outline" className="h-11 flex-1 rounded-xl px-4 text-sm font-semibold">
            <Link href={`/browse/${item.id}`}>Open details</Link>
          </Button>

          {/* <Button type="button" className="h-11 flex-1 rounded-xl px-4 text-sm font-semibold" onClick={handleAddToCart} disabled={!canAddToCart}>
            <ShoppingCart className="mr-2 size-4" />
            {canAddToCart ? 'Add to cart' : 'Pick dates'}
          </Button> */}
        </div>
      </div>
    </article>
  )
}