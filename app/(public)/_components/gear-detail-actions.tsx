'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CalendarDays, LoaderCircle, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { addItemToCart, calculateRentalDays } from '@/lib/cart'
import type { GearItem } from '@/lib/gear'

type GearDetailActionsProps = {
  gear: GearItem
  initialStartDate: string
  initialEndDate: string
}

export default function GearDetailActions({ gear, initialStartDate, initialEndDate }: GearDetailActionsProps) {
  const router = useRouter()
  const [quantity, setQuantity] = useState(1)
  const [startDate, setStartDate] = useState(initialStartDate)
  const [endDate, setEndDate] = useState(initialEndDate)
  const [isSaving, setIsSaving] = useState(false)

  const subtotal = useMemo(() => {
    const price = Number(gear.pricePerDay)
    const days = calculateRentalDays(startDate, endDate)

    if (Number.isNaN(price) || !startDate || !endDate) {
      return 0
    }

    return price * days * quantity
  }, [endDate, gear.pricePerDay, quantity, startDate])

  const canAdd = Boolean(startDate && endDate && quantity > 0 && gear.quantityAvail > 0)

  const handleAddToCart = async () => {
    if (!canAdd) {
      toast.info('Choose rental dates before adding this item.')
      return
    }

    setIsSaving(true)

    try {
      addItemToCart({
        gearId: gear.id,
        name: gear.name,
        brand: gear.brand,
        category: gear.category,
        image: gear.images[0] ?? '',
        pricePerDay: gear.pricePerDay,
        quantity,
        startDate,
        endDate,
        availableQuantity: gear.quantityAvail,
      })

      toast.success('Added to cart')
      router.push('/dashboard')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Reserve now</p>
          <h2 className="mt-2 text-2xl font-semibold text-foreground">Add this gear to your cart</h2>
        </div>

        <div className="rounded-2xl bg-muted px-3 py-2 text-right">
          <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">Availability</p>
          <p className="text-sm font-semibold text-foreground">{gear.quantityAvail} left</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <label className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Quantity</span>
          <input
            type="number"
            min="1"
            max={gear.quantityAvail}
            value={quantity}
            onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Start date</span>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <CalendarDays className="size-4 text-muted-foreground" />
              <input
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">End date</span>
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <CalendarDays className="size-4 text-muted-foreground" />
              <input
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
          </label>
        </div>

        <div className="rounded-2xl bg-muted/60 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/55">Estimated subtotal</p>
          <p className="mt-2 text-3xl font-bold text-foreground">₹{subtotal.toLocaleString('en-IN')}</p>
          <p className="mt-1 text-sm text-foreground/60">
            {startDate && endDate ? `${calculateRentalDays(startDate, endDate)} rental day${calculateRentalDays(startDate, endDate) === 1 ? '' : 's'}` : 'Select dates to calculate the rental total.'}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button type="button" className="h-11 flex-1 rounded-xl px-4 text-sm font-semibold" onClick={handleAddToCart} disabled={!canAdd || isSaving}>
            {isSaving ? <LoaderCircle className="mr-2 size-4 animate-spin" /> : <ShoppingCart className="mr-2 size-4" />}
            Add to cart
          </Button>

          <Button asChild variant="outline" className="h-11 flex-1 rounded-xl px-4 text-sm font-semibold">
            <Link href="/dashboard">Go to cart</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}