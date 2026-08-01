'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Filter, RotateCcw, Search } from 'lucide-react'

type BrowseFiltersProps = {
  categories: string[]
  initialValues: {
    name: string
    brand: string
    category: string
    minPrice: string
    maxPrice: string
    startDate: string
    endDate: string
  }
}

export default function BrowseFilters({ categories, initialValues }: BrowseFiltersProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [form, setForm] = useState(initialValues)
  const hasMounted = useRef(false)

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true
      return
    }

    const params = new URLSearchParams()

    Object.entries(form).forEach(([key, value]) => {
      if (value.trim()) {
        params.set(key, value.trim())
      }
    })

    router.replace(`${pathname}${params.toString() ? `?${params.toString()}` : ''}`)
  }, [form, pathname, router])

  const updateField = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleReset = () => {
    const emptyForm = {
      name: '',
      brand: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      startDate: '',
      endDate: '',
    }

    setForm(emptyForm)
    router.push(pathname)
  }

  return (
    <section className="rounded-[1.75rem] border border-border bg-card/80 p-5 shadow-sm backdrop-blur">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Browse</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Filter the live inventory</h1>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      <div className="space-y-4">
        <label className="space-y-2 block">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Search</span>
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <Search size={16} className="shrink-0 text-muted-foreground" />
            <input
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="Tent, Trek, helmet..."
              className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
        </label>

        <label className="space-y-2 block">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Category</span>
          <select
            value={form.category}
            onChange={(event) => updateField('category', event.target.value)}
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            <option value="">All</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 block">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Brand</span>
          <input
            value={form.brand}
            onChange={(event) => updateField('brand', event.target.value)}
            placeholder="Coleman"
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="space-y-2 block">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Min price</span>
          <input
            type="number"
            min="0"
            value={form.minPrice}
            onChange={(event) => updateField('minPrice', event.target.value)}
            placeholder="0"
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="space-y-2 block">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Max price</span>
          <input
            type="number"
            min="0"
            value={form.maxPrice}
            onChange={(event) => updateField('maxPrice', event.target.value)}
            placeholder="5000"
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="space-y-2 block">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Start date</span>
          <input
            type="date"
            value={form.startDate}
            onChange={(event) => updateField('startDate', event.target.value)}
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        <label className="space-y-2 block">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">End date</span>
          <input
            type="date"
            value={form.endDate}
            onChange={(event) => updateField('endDate', event.target.value)}
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </label>

        {/* <p className="flex items-center gap-2 text-sm text-foreground/60">
          <Filter size={16} />
          Filters apply immediately as you change them.
        </p> */}
      </div>
    </section>
  )
}