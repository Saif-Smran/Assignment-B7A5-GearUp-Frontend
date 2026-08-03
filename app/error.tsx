'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'

type ErrorPageProps = {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-3xl items-center px-4 py-16">
      <div className="w-full rounded-[1.75rem] border border-border bg-card p-8 text-center shadow-sm">
        <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-6" />
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.24em] text-primary">Something broke</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">We hit an unexpected error</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-foreground/65">
          Refresh the page or return to a safe route. If the issue keeps happening, the backend response may be missing data the current screen expects.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={reset} className="h-11 rounded-full px-5 text-sm font-semibold">
            <RotateCcw className="mr-2 size-4" />
            Try again
          </Button>
          <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
            <Link href="/">
              <ArrowLeft className="mr-2 size-4" />
              Go home
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}