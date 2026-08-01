import Link from 'next/link'
import GearCard from './gear-card'
import type { GearItem } from '@/lib/gear'

type GearGridProps = {
  items: GearItem[]
  title?: string
  description?: string
  emptyMessage?: string
  showCartAction?: boolean
  startDate?: string
  endDate?: string
}

export default function GearGrid({
  items,
  title = 'Live gear inventory',
  description = 'Browse the current catalog and open any item to see the full rental details.',
  emptyMessage = 'No gear matches the current filters.',
  showCartAction = false,
  startDate,
  endDate,
}: GearGridProps) {
  return (
    <section className="bg-background py-16">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-10 flex flex-col gap-4 rounded-[1.75rem] border border-border bg-card/85 p-6 shadow-sm backdrop-blur md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-primary">Inventory</p>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">{title}</h2>
            <p className="max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>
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

        {items.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {items.map((gearItem) => (
              <GearCard
                key={gearItem.id}
                id={gearItem.id}
                image={gearItem.images[0]}
                category={gearItem.category}
                name={gearItem.name}
                brand={gearItem.brand}
                description={gearItem.description}
                pricePerDay={gearItem.pricePerDay}
                quantityTotal={gearItem.quantityTotal}
                quantityAvail={gearItem.quantityAvail}
                reviewsCount={gearItem.reviews.length}
                showCartAction={showCartAction}
                startDate={startDate}
                endDate={endDate}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-[1.75rem] border border-dashed border-border bg-card/70 p-10 text-center">
            <p className="text-lg font-semibold text-foreground">{emptyMessage}</p>
            <p className="mt-2 text-sm text-muted-foreground">Try a different category, brand, or price range.</p>
            <ButtonLink />
          </div>
        )}

        <div className="mt-12 flex justify-center">
          <Link href="/browse" className="rounded-full border-2 border-border px-8 py-3 font-medium text-foreground transition-colors hover:bg-muted">
            View all gear
          </Link>
        </div>
      </div>
    </section>
  )
}

function ButtonLink() {
  return (
    <div className="mt-6">
      <Link href="/browse" className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">
        Clear filters
      </Link>
    </div>
  )
}
