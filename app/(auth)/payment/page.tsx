'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CreditCard, LoaderCircle, ShieldCheck, Sparkles } from 'lucide-react'
import AuthGuard from '@/components/shared/auth-guard'
import { Button } from '@/components/ui/button'
import { getAuthHeaders, readAuthSession } from '@/lib/auth'
import { clearCart, calculateCartTotal, readCartItems, subscribeCartChanges, type CartItem } from '@/lib/cart'
import { createPaymentIntent, createRentalOrder } from '@/lib/payments'
import { toast } from 'sonner'

import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function PaymentPage() {
  return (
    <AuthGuard allowedRoles={['CUSTOMER']} redirectTo="/login">
      <PaymentContent />
    </AuthGuard>
  )
}

function PaymentContent() {
  useDynamicTitle('Checkout & Payment')
  const router = useRouter()
  const [items, setItems] = useState<CartItem[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const syncCart = () => setItems(readCartItems())

    syncCart()
    return subscribeCartChanges(syncCart)
  }, [])

  const total = useMemo(() => calculateCartTotal(items), [items])

  const handleCheckout = async () => {
    const session = readAuthSession()

    if (!session) {
      router.replace('/login?next=/payment')
      return
    }

    if (items.length === 0) {
      setError('Add at least one item to the cart before payment.')
      return
    }

    setError(null)
    setIsProcessing(true)

    try {
      const orderResponse = await createRentalOrder(items, getAuthHeaders(session))
      const paymentResponse = await createPaymentIntent(orderResponse.data.id, 'STRIPE', getAuthHeaders(session))

      toast.success('Checkout session created', {
        description: 'Redirecting to Stripe checkout.',
      })

      clearCart()
      window.location.href = paymentResponse.data.checkoutUrl
    } catch (checkoutError) {
      const errorMessage = checkoutError instanceof Error ? checkoutError.message : 'Unable to start checkout right now.'
      setError(errorMessage)
      toast.error('Checkout failed', {
        description: errorMessage,
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="bg-background py-10">
      <div className="mx-auto max-w-5xl px-4">
        <div className="mb-8 rounded-[1.75rem] border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Protected checkout</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Payment</h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">
                The payment page is locked to customers. It creates the rental order first and then opens the checkout URL returned by the payment API.
              </p>
            </div>

            <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/dashboard">Back to cart</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="space-y-4">
            {items.length > 0 ? (
              items.map((item) => (
                <article key={`${item.gearId}:${item.startDate}:${item.endDate}`} className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">{item.category}</p>
                      <h2 className="mt-1 text-2xl font-semibold text-foreground">{item.name}</h2>
                      <p className="mt-1 text-sm text-foreground/60">{item.brand}</p>
                    </div>

                    <div className="rounded-2xl bg-muted px-4 py-3 text-right">
                      <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">Qty</p>
                      <p className="text-lg font-semibold text-foreground">{item.quantity}</p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 md:grid-cols-3">
                    <InfoBox label="Start" value={item.startDate} />
                    <InfoBox label="End" value={item.endDate} />
                    <InfoBox label="Rate" value={`৳${Number(item.pricePerDay).toLocaleString('en-IN')}/day`} />
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-[1.75rem] border border-dashed border-border bg-card p-10 text-center shadow-sm">
                <CreditCard className="mx-auto size-10 text-primary" />
                <h2 className="mt-4 text-2xl font-semibold text-foreground">Your cart is empty</h2>
                <p className="mt-2 text-sm text-foreground/60">Add gear from the browse page or a detail page before checkout.</p>
                <Button asChild className="mt-6 h-11 rounded-full px-5 text-sm font-semibold">
                  <Link href="/browse">Browse gear</Link>
                </Button>
              </div>
            )}
          </section>

          <aside className="space-y-4">
            <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                <ShieldCheck className="size-4" />
                Secure checkout
              </div>

              <div className="mt-5 space-y-3 rounded-2xl bg-muted/60 p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-foreground/70">Items</span>
                  <span className="text-sm font-semibold text-foreground">{items.length}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span className="text-sm text-foreground/70">Total</span>
                  <span className="text-lg font-bold text-foreground">৳{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {error ? <p className="mt-4 rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p> : null}

              <Button
                className="mt-5 h-11 w-full rounded-full px-5 text-sm font-semibold"
                onClick={handleCheckout}
                disabled={isProcessing || items.length === 0}
              >
                {isProcessing ? <LoaderCircle className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
                Continue to Stripe
              </Button>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">How it works</p>
              <ol className="mt-4 space-y-3 text-sm leading-7 text-foreground/70">
                <li>1. Create a rental order from the cart contents.</li>
                <li>2. Create a payment intent for the rental order.</li>
                <li>3. Redirect the browser to the checkout URL returned by the backend.</li>
              </ol>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-muted/60 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">{label}</p>
      <p className="mt-2 text-sm font-semibold text-foreground">{value}</p>
    </div>
  )
}