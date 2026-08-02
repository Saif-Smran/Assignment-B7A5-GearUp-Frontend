"use client"

import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight, ShoppingCart, Star } from 'lucide-react'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { addItemToCart } from '@/lib/cart'
import { toast } from 'sonner'

export interface GearCardProps {
  id: string
  image: string
  category: string
  name: string
  brand: string
  description: string
  pricePerDay: string
  quantityTotal: number
  quantityAvail: number
  reviewsCount: number
  startDate?: string
  endDate?: string
  showCartAction?: boolean
}

export default function GearCard({
  id,
  image,
  category,
  name,
  brand,
  description,
  pricePerDay,
  quantityTotal,
  quantityAvail,
  reviewsCount,
  startDate,
  endDate,
  showCartAction = false,
}: GearCardProps) {
  const isAvailable = quantityAvail > 0
  const canQuickAdd = useMemo(() => Boolean(showCartAction && startDate && endDate && isAvailable), [endDate, isAvailable, showCartAction, startDate])

  const handleAddToCart = () => {
    if (!canQuickAdd || !startDate || !endDate) {
      toast.info('Pick rental dates first.')
      return
    }

    addItemToCart({
      gearId: id,
      name,
      brand,
      category,
      image,
      pricePerDay,
      quantity: 1,
      startDate,
      endDate,
      availableQuantity: quantityAvail,
    })

    toast.success(`${name} added to your cart.`)
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-64 overflow-hidden bg-muted">
        {image ? (
          <Image
            src={image}
            alt={name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 bg-[linear-gradient(135deg,_rgba(176,47,0,0.2),_rgba(19,27,46,0.88))]" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/65 via-black/10 to-transparent" />

        <div className="absolute left-4 top-4 flex gap-2">
          <span className="rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground backdrop-blur">
            {category}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] backdrop-blur ${
              isAvailable ? 'bg-emerald-500/15 text-emerald-700' : 'bg-slate-500/15 text-slate-700'
            }`}
          >
            {isAvailable ? 'Available' : 'Reserved'}
          </span>
        </div>

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/70">{brand}</p>
            <h3 className="mt-1 text-2xl font-semibold leading-tight">{name}</h3>
          </div>
          <Button asChild size="icon" className="h-11 w-11 rounded-full bg-white text-foreground hover:bg-white/95">
            <Link href={`/browse/${id}`} aria-label={`View ${name}`}>
              <ArrowRight size={18} />
            </Link>
          </Button>
        </div>
      </div>

      <div className="space-y-5 p-5">
        <p className="min-h-12 text-sm leading-6 text-muted-foreground">{description}</p>

        <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/70 px-4 py-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Price / day</p>
            <p className="mt-1 text-xl font-bold text-foreground">৳{pricePerDay}</p>
          </div>

          <div className="text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Inventory</p>
            <p className="mt-1 text-sm font-medium text-foreground">
              {quantityAvail}/{quantityTotal} left
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Star size={14} className="text-primary" />
            {reviewsCount} review{reviewsCount === 1 ? '' : 's'}
          </span>
          {/* <span className="font-semibold text-primary">View details</span> */}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="outline" className="h-11 flex-1 rounded-xl px-4 text-sm font-semibold">
            <Link href={`/browse/${id}`}>Open details</Link>
          </Button>

          {showCartAction ? (
            <Button
              type="button"
              className="h-11 flex-1 rounded-xl px-4 text-sm font-semibold"
              onClick={handleAddToCart}
              disabled={!canQuickAdd}
            >
              <ShoppingCart className="mr-2 size-4" />
              {canQuickAdd ? 'Add to cart' : 'Pick dates'}
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  )
}
