'use client'

import { Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { BadgeCheck, CreditCard, LoaderCircle, ReceiptText, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'

import { useDynamicTitle } from '@/components/shared/dynamic-header'

function firstParam(value: string | null) {
  return value && value.trim() ? value.trim() : ''
}

function PaymentSuccessContent() {
  useDynamicTitle('Payment Successful')
  const searchParams = useSearchParams()
  const orderId = firstParam(searchParams.get('orderId') ?? searchParams.get('order') ?? searchParams.get('rentalOrderId'))
  const paymentId = firstParam(searchParams.get('paymentId') ?? searchParams.get('transactionId') ?? searchParams.get('checkoutSessionId'))

  return (
    <div className="bg-background py-10">
      <div className="mx-auto max-w-4xl px-4">
        <div className="rounded-[1.75rem] border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-secondary/10 text-secondary">
            <BadgeCheck className="size-8" />
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-primary">Payment complete</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Your rental has been confirmed</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-foreground/65">
            The checkout flow finished successfully. You can return to your dashboard to review the order state, or keep browsing for more gear.
          </p>

          <div className="mt-8 grid gap-4 text-left sm:grid-cols-3">
            <InfoCard label="Next step" value="Track the rental status from your dashboard" icon={<ShoppingBag className="size-4" />} />
            <InfoCard label="Order ref" value={orderId || 'Returned by the backend if provided'} icon={<ReceiptText className="size-4" />} />
            <InfoCard label="Payment ref" value={paymentId || 'Returned by the gateway if provided'} icon={<CreditCard className="size-4" />} />
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/dashboard">Open dashboard</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/browse">Browse more gear</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading payment confirmation...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  )
}

function InfoCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-background p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-foreground/55">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-sm font-semibold leading-6 text-foreground">{value}</p>
    </div>
  )
}