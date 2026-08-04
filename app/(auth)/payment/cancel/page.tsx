'use client'

import Link from 'next/link'
import { AlertTriangle, RefreshCcw, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function PaymentCancelPage() {
  useDynamicTitle('Payment Cancelled')
  return (
    <div className="bg-background py-10">
      <div className="mx-auto max-w-4xl px-4">
        <div className="rounded-[1.75rem] border border-border bg-card p-8 text-center shadow-sm">
          <div className="mx-auto flex size-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-900">
            <AlertTriangle className="size-8" />
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-primary">Payment cancelled</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Checkout was not completed</h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-foreground/65">
            No charge was finalized. You can return to the cart, adjust the rental dates, or try the payment flow again once you are ready.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/dashboard">
                <ShoppingBag className="mr-2 size-4" />
                Back to cart
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
              <Link href="/payment">
                <RefreshCcw className="mr-2 size-4" />
                Try checkout again
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}