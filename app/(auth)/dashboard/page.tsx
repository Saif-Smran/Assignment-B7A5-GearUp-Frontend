'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { ArrowRight, CalendarDays, ShoppingCart, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { clearCart, calculateCartTotal, calculateRentalDays, readCartItems, removeCartItem, subscribeCartChanges, updateCartQuantity, type CartItem } from '@/lib/cart'

export default function CustomerDashboardPage() {
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    const syncCart = () => setItems(readCartItems())

    syncCart()
    return subscribeCartChanges(syncCart)
  }, [])

  const total = useMemo(() => calculateCartTotal(items), [items])

  return (
    <div className="bg-background py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex flex-col gap-4 rounded-[1.75rem] border border-border bg-card p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Customer dashboard</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">My cart</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">
              Items you add from browse or the single item page are stored locally here before you open the payment page.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/browse">Continue browsing</Link>
            </Button>
            <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/payment">Proceed to payment</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section className="space-y-4">
            {items.length > 0 ? (
              items.map((item) => {
                const rentalDays = calculateRentalDays(item.startDate, item.endDate)
                const subtotal = Number(item.pricePerDay) * rentalDays * item.quantity

                return (
                  <article key={`${item.gearId}:${item.startDate}:${item.endDate}`} className="overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-sm">
                    <div className="grid gap-4 p-5 sm:grid-cols-[120px_1fr]">
                      <div className="overflow-hidden rounded-2xl bg-muted">
                        {item.image ? (
                          <Image src={item.image} alt={item.name} width={120} height={120} className="h-full w-full object-cover" />
                        ) : null}
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">{item.category}</p>
                            <h2 className="mt-1 text-2xl font-semibold text-foreground">{item.name}</h2>
                            <p className="text-sm text-foreground/60">{item.brand}</p>
                          </div>
                          <div className="rounded-2xl bg-muted px-4 py-3 text-right">
                            <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">Subtotal</p>
                            <p className="text-lg font-semibold text-foreground">₹{subtotal.toLocaleString('en-IN')}</p>
                          </div>
                        </div>

                        <p className="text-sm leading-6 text-foreground/65">{item.availableQuantity} units available when you added this item to your cart.</p>

                        <div className="grid gap-3 md:grid-cols-3">
                          <Field label="Quantity" value={String(item.quantity)} />
                          <Field label="Start" value={item.startDate} icon={<CalendarDays className="size-4 text-primary" />} />
                          <Field label="End" value={item.endDate} icon={<CalendarDays className="size-4 text-primary" />} />
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                          <Button
                            variant="outline"
                            className="h-10 rounded-full px-4 text-sm font-semibold"
                            onClick={() => removeCartItem(item.gearId, item.startDate, item.endDate)}
                          >
                            <Trash2 className="mr-2 size-4" />
                            Remove
                          </Button>

                          <div className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5">
                            <button type="button" className="rounded-full px-2 py-1 text-sm font-semibold text-foreground hover:bg-muted" onClick={() => updateCartQuantity(item.gearId, item.startDate, item.endDate, item.quantity - 1)}>
                              -
                            </button>
                            <span className="min-w-6 text-center text-sm font-semibold text-foreground">{item.quantity}</span>
                            <button type="button" className="rounded-full px-2 py-1 text-sm font-semibold text-foreground hover:bg-muted" onClick={() => updateCartQuantity(item.gearId, item.startDate, item.endDate, item.quantity + 1)}>
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })
            ) : (
              <div className="rounded-[1.75rem] border border-dashed border-border bg-card p-10 text-center">
                <ShoppingCart className="mx-auto size-10 text-primary" />
                <h2 className="mt-4 text-2xl font-semibold text-foreground">Your cart is empty</h2>
                <p className="mt-2 text-sm text-foreground/60">Browse the live inventory and add rental dates to start building an order.</p>
                <Button asChild className="mt-6 h-11 rounded-full px-5 text-sm font-semibold">
                  <Link href="/browse">
                    Browse gear
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Order summary</p>
              <div className="mt-4 space-y-3 text-sm text-foreground/70">
                <SummaryRow label="Items" value={`${items.length}`} />
                <SummaryRow label="Total" value={`₹${total.toLocaleString('en-IN')}`} emphasis />
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold" disabled={items.length === 0}>
                  <Link href="/payment">Proceed to payment</Link>
                </Button>
                <Button
                  variant="outline"
                  className="h-11 rounded-full px-5 text-sm font-semibold"
                  disabled={items.length === 0}
                  onClick={() => {
                    clearCart()
                    router.refresh()
                  }}
                >
                  Clear cart
                </Button>
              </div>
            </div>

            {/* <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Next step</p>
              <p className="mt-3 text-sm leading-7 text-foreground/70">
                When you continue, the app creates the rental order first and then opens the payment provider checkout URL returned by the backend.
              </p>
            </div> */}
          </aside>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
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

function SummaryRow({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div className={`flex items-center justify-between gap-4 rounded-2xl ${emphasis ? 'bg-muted px-4 py-4' : 'bg-background px-4 py-3'}`}>
      <span className={`text-sm ${emphasis ? 'font-semibold text-foreground' : ''}`}>{label}</span>
      <span className={`text-sm ${emphasis ? 'font-bold text-foreground' : 'font-semibold text-foreground'}`}>{value}</span>
    </div>
  )
}