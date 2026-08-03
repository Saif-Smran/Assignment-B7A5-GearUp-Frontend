import Link from 'next/link'
import { ArrowLeft, Compass, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[72vh] max-w-4xl items-center px-4 py-16">
      <div className="w-full overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-sm">
        <div className="grid gap-0 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative flex items-center justify-center bg-[linear-gradient(145deg,_rgba(176,47,0,0.15),_rgba(19,27,46,0.92))] px-8 py-16 text-center text-white">
            <div className="max-w-md">
              <div className="mx-auto flex size-16 items-center justify-center rounded-3xl border border-white/20 bg-white/10">
                <SearchX className="size-8" />
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.24em] text-white/75">Lost trail</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight sm:text-5xl">Page not found</h1>
              <p className="mt-4 text-sm leading-7 text-white/75">
                The page you opened does not exist, was moved, or is unavailable in this workspace.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center p-8 sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">GearUp</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">Keep moving</h2>
            <p className="mt-4 text-sm leading-7 text-foreground/65">
              Return to the homepage, browse available gear, or jump into your dashboard based on your role.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold">
                <Link href="/">
                  <ArrowLeft className="mr-2 size-4" />
                  Go home
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
                <Link href="/browse">
                  <Compass className="mr-2 size-4" />
                  Browse gear
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}