'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, LoaderCircle, Package2, ReceiptText, ShieldCheck, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getAdminGear, getAdminRentals, getAdminUsers } from '@/lib/admin'

export default function AdminDashboardPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userCount, setUserCount] = useState(0)
  const [activeGearCount, setActiveGearCount] = useState(0)
  const [activeRentalCount, setActiveRentalCount] = useState(0)

  useEffect(() => {
    const loadOverview = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const [users, gear, rentals] = await Promise.all([getAdminUsers(), getAdminGear(), getAdminRentals()])
        setUserCount(users.length)
        setActiveGearCount(gear.filter((item) => item.isActive).length)
        setActiveRentalCount(rentals.filter((item) => !['RETURNED', 'CANCELLED'].includes(item.status)).length)
      } catch (overviewError) {
        setError(overviewError instanceof Error ? overviewError.message : 'Unable to load admin overview.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadOverview()
  }, [])

  const cards = useMemo(
    () => [
      {
        label: 'Users',
        value: userCount,
        icon: Users,
        note: 'Registered accounts',
        href: '/dashboard/admin/users',
      },
      {
        label: 'Active gear',
        value: activeGearCount,
        icon: Package2,
        note: 'Published inventory',
        href: '/dashboard/admin/gear',
      },
      {
        label: 'Open rentals',
        value: activeRentalCount,
        icon: ReceiptText,
        note: 'Needs attention',
        href: '/dashboard/admin/rentals',
      },
    ],
    [activeGearCount, activeRentalCount, userCount],
  )

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-sm">
        <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)] lg:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Admin dashboard</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Operations overview</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">
              Monitor users, catalog health, and rental activity from a single workspace. Each section below links directly to the live admin lists.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="h-11 rounded-full px-5 text-sm font-semibold">
                <Link href="/dashboard/admin/users">
                  Review users
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold">
                <Link href="/dashboard/admin/gear">Inspect gear</Link>
              </Button>
            </div>
          </div>

          {/* <div className="rounded-[1.5rem] border border-border bg-background p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                <ShieldCheck className="size-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/55">Control center</p>
                <p className="text-sm font-semibold text-foreground">Connected to live admin APIs</p>
              </div>
            </div>

            <div className="mt-4 space-y-3 text-sm text-foreground/70">
              <MetricRow label="Users endpoint" value="/api/admin/users" />
              <MetricRow label="Gear endpoint" value="/api/admin/gear" />
              <MetricRow label="Rentals endpoint" value="/api/admin/rentals" />
            </div>
          </div> */}
        </div>
      </section>

      {error ? <div className="rounded-[1.5rem] border border-destructive/25 bg-destructive/10 p-4 text-sm font-medium text-destructive">{error}</div> : null}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-[1.5rem] border border-border bg-card text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading admin overview...
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon

            return (
              <Link key={card.label} href={card.href} className="group rounded-[1.5rem] border border-border bg-card p-5 shadow-sm transition-transform hover:-translate-y-0.5">
                <div className="inline-flex rounded-xl bg-primary/10 p-2 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-4" />
                </div>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">{card.label}</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">{card.value}</p>
                <p className="mt-1 text-sm text-foreground/60">{card.note}</p>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-card px-4 py-3">
      <span className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/55">{label}</span>
      <span className="text-sm font-semibold text-foreground">{value}</span>
    </div>
  )
}