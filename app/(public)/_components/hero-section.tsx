"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Search, MapPin } from 'lucide-react'

type HeroSectionProps = {
  categories: string[]
}

export default function HeroSection({ categories }: HeroSectionProps) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()

    if (search.trim()) {
      params.set('name', search.trim())
    }

    if (category) {
      params.set('category', category)
    }

    if (startDate) {
      params.set('startDate', startDate)
    }

    if (endDate) {
      params.set('endDate', endDate)
    }

    router.push(`/browse${params.toString() ? `?${params.toString()}` : ''}`)
  }

  function onQuickFill() {
    setSearch('Coleman tent')
    setCategory('CAMPING')
    setStartDate('2026-08-01')
    setEndDate('2026-08-05')
  }

  return (
    <section className="relative overflow-hidden border-b border-border bg-[radial-gradient(circle_at_top_left,_rgba(176,47,0,0.16),_transparent_32%),linear-gradient(135deg,_#131b2e_0%,_#17243a_54%,_#0e141f_100%)] text-white">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop')] bg-cover bg-center opacity-15" />
      <div className="relative mx-auto flex min-h-[32rem] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid w-full gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.24em] text-white/85 backdrop-blur">
              GearUp rental marketplace
            </div>
            <h1 className="max-w-2xl font-heading text-5xl font-semibold leading-tight sm:text-6xl lg:text-7xl">
              Find the right gear before the trail, trip, or ride starts.
            </h1>
            <p className="max-w-2xl text-base leading-7 text-white/78 sm:text-lg">
              Search live inventory, filter by category or brand, and send the exact rental window straight into your cart.
            </p>

            <div className="flex flex-wrap gap-3 text-sm text-white/70">
              {categories.slice(0, 4).map((item) => (
                <span key={item} className="rounded-full border border-white/15 bg-white/8 px-3 py-1.5 backdrop-blur">
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-white/12 bg-white/10 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.24)] backdrop-blur-xl sm:p-5">
            <form onSubmit={onSubmit} className="space-y-4 rounded-[1.5rem] bg-white p-5 text-foreground shadow-[0_20px_60px_rgba(19,27,46,0.12)]">
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Search</span>
                <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                  <MapPin size={18} className="shrink-0 text-muted-foreground" />
                  <input
                    aria-label="Search gear"
                    placeholder="Camping tent, Trek, helmet..."
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                  />
                </div>
              </label>

              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Category</span>
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">All categories</option>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Start</span>
                  <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                    <Calendar size={18} className="shrink-0 text-muted-foreground" />
                    <input
                      aria-label="Start date"
                      type="date"
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                      className="w-full bg-transparent text-sm outline-none"
                    />
                  </div>
                </label>

                <label className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">End</span>
                  <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                    <Calendar size={18} className="shrink-0 text-muted-foreground" />
                    <input
                      aria-label="End date"
                      type="date"
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="w-full bg-transparent text-sm outline-none"
                    />
                  </div>
                </label>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  <Search size={16} />
                  Search gear
                </button>
                <button
                  type="button"
                  onClick={onQuickFill}
                  className="inline-flex h-12 items-center justify-center rounded-2xl border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
                >
                  Quick sample
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
