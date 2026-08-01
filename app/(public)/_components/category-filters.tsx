import Link from 'next/link'

type CategoryFiltersProps = {
  categories: string[]
}

export default function CategoryFilters({ categories }: CategoryFiltersProps) {
  return (
    <section className="border-b border-border bg-card/80 py-6 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Categories</p>
            <h2 className="mt-1 text-lg font-semibold text-foreground">Browse the live inventory by gear type</h2>
          </div>

          <Link href="/browse" className="text-sm font-medium text-primary transition-colors hover:text-primary/80">
            View all gear
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2">
          <Link
            href="/browse"
            className="shrink-0 rounded-full border border-border bg-background px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            All gear
          </Link>

          {categories.map((category) => (
            <Link
              key={category}
              href={`/browse?category=${encodeURIComponent(category)}`}
              className="shrink-0 rounded-full border border-border px-5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {category}
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
