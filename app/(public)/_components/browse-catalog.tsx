'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react'
import type { GearItem } from '@/lib/gear'
import BrowseCard from './browse-card'

type BrowseCatalogProps = {
  items: GearItem[]
  categories: string[]
}

type CatalogFilters = {
  search: string
  category: string
  brand: string
  minPrice: string
  maxPrice: string
  startDate: string
  endDate: string
}

const INITIAL_FILTERS: CatalogFilters = {
  search: '',
  category: '',
  brand: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
}

const ITEMS_PER_PAGE = 9

export default function BrowseCatalog({ items, categories }: BrowseCatalogProps) {
  const [filters, setFilters] = useState<CatalogFilters>(INITIAL_FILTERS)
  const [currentPage, setCurrentPage] = useState(1)

  const filteredItems = useMemo(() => {
    const nameQuery = filters.search.trim().toLowerCase()
    const brandQuery = filters.brand.trim().toLowerCase()
    const categoryQuery = filters.category.trim().toLowerCase()
    const minPrice = filters.minPrice ? Number(filters.minPrice) : null
    const maxPrice = filters.maxPrice ? Number(filters.maxPrice) : null

    return items.filter((item) => {
      const matchesSearch = !nameQuery || [item.name, item.description, item.brand, item.category].some((value) => value.toLowerCase().includes(nameQuery))
      const matchesBrand = !brandQuery || item.brand.toLowerCase().includes(brandQuery)
      const matchesCategory = !categoryQuery || item.category.toLowerCase() === categoryQuery
      const numericPrice = Number(item.pricePerDay)
      const matchesMinPrice = minPrice === null || Number.isNaN(minPrice) || numericPrice >= minPrice
      const matchesMaxPrice = maxPrice === null || Number.isNaN(maxPrice) || numericPrice <= maxPrice

      return matchesSearch && matchesBrand && matchesCategory && matchesMinPrice && matchesMaxPrice
    })
  }, [filters, items])

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / ITEMS_PER_PAGE))
  const safePage = Math.min(currentPage, totalPages)
  const paginatedItems = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE
    return filteredItems.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  }, [filteredItems, safePage])

  const startItemIndex = filteredItems.length === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1
  const endItemIndex = Math.min(safePage * ITEMS_PER_PAGE, filteredItems.length)

  const setFilter = (key: keyof CatalogFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }))
    setCurrentPage(1)
  }

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS)
    setCurrentPage(1)
  }

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
      <aside className="lg:sticky lg:top-24">
        <section className="rounded-[1.75rem] border border-border bg-card/80 p-5 shadow-sm backdrop-blur">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Browse</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">Search and filters</h1>
            </div>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <RotateCcw size={16} />
              Reset
            </button>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Search</span>
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-background px-4 py-3 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
                <Search size={16} className="shrink-0 text-muted-foreground" />
                <input
                  value={filters.search}
                  onChange={(event) => setFilter('search', event.target.value)}
                  placeholder="Tent, Trek, helmet..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Category</span>
              <select
                value={filters.category}
                onChange={(event) => setFilter('category', event.target.value)}
                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              >
                <option value="">All categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-2">
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Brand</span>
              <input
                value={filters.brand}
                onChange={(event) => setFilter('brand', event.target.value)}
                placeholder="Coleman"
                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Min price</span>
                <input
                  type="number"
                  min="0"
                  value={filters.minPrice}
                  onChange={(event) => setFilter('minPrice', event.target.value)}
                  placeholder="0"
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Max price</span>
                <input
                  type="number"
                  min="0"
                  value={filters.maxPrice}
                  onChange={(event) => setFilter('maxPrice', event.target.value)}
                  placeholder="5000"
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
            </div>

            {/* <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">Start date</span>
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(event) => setFilter('startDate', event.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/60">End date</span>
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(event) => setFilter('endDate', event.target.value)}
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </label>
            </div> */}

            {/* <p className="flex items-center gap-2 text-sm text-foreground/60">
              <Filter size={16} />
              Filters apply immediately as you change them.
            </p> */}
          </div>
        </section>
      </aside>

      <section className="bg-background py-0">
        <div className="mb-10 flex flex-col gap-4 rounded-[1.75rem] border border-border bg-card/85 p-6 shadow-sm backdrop-blur md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Inventory</p>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Browse gear</h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
              {filteredItems.length} item{filteredItems.length === 1 ? '' : 's'} match the current filters.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center text-sm">
            <div className="rounded-2xl bg-muted px-4 py-3">
              <p className="text-2xl font-bold text-foreground">{items.length}</p>
              <p className="text-muted-foreground">Items</p>
            </div>
            <div className="rounded-2xl bg-muted px-4 py-3">
              <p className="text-2xl font-bold text-foreground">{items.filter((item) => item.quantityAvail > 0).length}</p>
              <p className="text-muted-foreground">Available</p>
            </div>
            <div className="rounded-2xl bg-muted px-4 py-3">
              <p className="text-2xl font-bold text-foreground">{items.reduce((count, item) => count + item.reviews.length, 0)}</p>
              <p className="text-muted-foreground">Reviews</p>
            </div>
          </div>
        </div>

        {filteredItems.length > 0 ? (
          <>
            <div className="mb-5 flex flex-col gap-3 rounded-[1.25rem] border border-border bg-card/70 px-4 py-3 text-sm text-foreground/70 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Showing {startItemIndex}-{endItemIndex} of {filteredItems.length} item{filteredItems.length === 1 ? '' : 's'}
              </p>
              <p>
                Page {safePage} of {totalPages}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
              {paginatedItems.map((item) => (
                <BrowseCard key={item.id} item={item} startDate={filters.startDate} endDate={filters.endDate} />
              ))}
            </div>

            {totalPages > 1 ? (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
                  disabled={safePage === 1}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      aria-current={page === safePage ? 'page' : undefined}
                      className={`inline-flex h-11 min-w-11 items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors ${
                        page === safePage ? 'bg-primary text-primary-foreground' : 'border border-border bg-card text-foreground hover:bg-muted'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
                  disabled={safePage === totalPages}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-card/70 p-10 text-center">
            <p className="text-lg font-semibold text-foreground">No gear matched your filters.</p>
            <p className="mt-2 text-sm text-muted-foreground">Try clearing the search or category filters to show the full catalog again.</p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Clear filters
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}