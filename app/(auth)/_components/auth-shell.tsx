import type { ReactNode } from 'react'
import Link from 'next/link'
import { ShieldCheck } from 'lucide-react'

type AuthShellProps = {
  eyebrow: string
  title: string
  description: string
  footerHref?: string
  footerLabel?: string
  asideTitle: string
  asideItems: string[]
  children: ReactNode
}

export default function AuthShell({
  eyebrow,
  title,
  description,
  footerHref,
  footerLabel,
  asideTitle,
  asideItems,
  children,
}: AuthShellProps) {
  return (
    <section className="mx-auto flex min-h-[calc(100vh-6rem)] max-w-3xl items-center justify-center px-4 pb-16 pt-10 sm:px-6 lg:px-8">
      <div className="grid w-full gap-6 rounded-[1.75rem] border border-border bg-white/90 p-6 shadow-[0_24px_80px_rgba(15,23,42,0.08)] backdrop-blur lg:grid-cols-[minmax(0,1fr)_240px] lg:p-8">
        <div>
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            <ShieldCheck className="size-4" />
            {eyebrow}
          </div>

          <div className="max-w-2xl">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{title}</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-foreground/70">{description}</p>
          </div>

          <div className="mt-8">{children}</div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-sm text-foreground/70">
            <span>Protected by bearer tokens and refresh-token recovery.</span>
            {footerHref && footerLabel ? (
              <Link href={footerHref} className="inline-flex items-center gap-2 font-medium text-primary transition-colors hover:text-primary/80">
                {footerLabel}
              </Link>
            ) : null}
          </div>
        </div>

        <aside className="rounded-[1.5rem] border border-border bg-muted/40 p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Session notes</p>
          <h2 className="mt-2 text-lg font-semibold text-foreground">{asideTitle}</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-foreground/70">
            {asideItems.map((item) => (
              <li key={item} className="rounded-2xl bg-background px-3 py-2">
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  )
}