import { LoaderCircle, Compass } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LoadingSpinner({
  className,
  size = 'md',
  label = 'Loading...',
}: {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  label?: string
}) {
  const iconSizes = {
    sm: 'size-4',
    md: 'size-6',
    lg: 'size-10',
  }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3 p-6 text-center', className)}>
      <div className="relative flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-primary/20 blur-md animate-pulse" />
        <Compass className={cn('animate-spin text-primary relative z-10', iconSizes[size])} />
      </div>
      {label ? (
        <p className="text-sm font-medium tracking-wide text-foreground/75 animate-pulse">
          {label}
        </p>
      ) : null}
    </div>
  )
}

export function LoadingPageFallback({ message = 'Fetching latest gear and data...' }: { message?: string }) {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center p-8">
      <div className="relative flex flex-col items-center justify-center rounded-[2rem] border border-border bg-card/80 p-10 shadow-lg backdrop-blur-md max-w-sm w-full">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
          <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-xl animate-pulse" />
          <Compass className="size-10 animate-spin text-primary relative z-10" />
        </div>
        <h3 className="font-heading text-xl font-bold tracking-tight text-foreground">GearUp</h3>
        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{message}</p>
        <div className="mt-6 h-1 w-32 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-full bg-primary animate-[shimmer_1.5s_infinite_linear] origin-left" />
        </div>
      </div>
    </div>
  )
}

export function LoadingGridSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8 animate-pulse">
      <div className="h-8 w-48 rounded-xl bg-muted" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-[1.5rem] border border-border bg-card p-4 space-y-4">
            <div className="aspect-[4/3] w-full rounded-2xl bg-muted" />
            <div className="h-5 w-3/4 rounded-lg bg-muted" />
            <div className="h-4 w-1/2 rounded-lg bg-muted" />
            <div className="flex justify-between items-center pt-2">
              <div className="h-6 w-20 rounded-lg bg-muted" />
              <div className="h-9 w-24 rounded-full bg-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
