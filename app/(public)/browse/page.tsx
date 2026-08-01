import BrowseFilters from '../_components/browse-filters'
import GearGrid from '../_components/gear-grid'
import { getGearCategories, getGearItems } from '@/lib/gear'

export const dynamic = 'force-dynamic'

type BrowsePageProps = {
  searchParams?: Record<string, string | string[] | undefined>
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? '' : value ?? ''
}

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const resolvedSearchParams = searchParams ?? {}
  const filters = {
    name: firstValue(resolvedSearchParams.name),
    brand: firstValue(resolvedSearchParams.brand),
    category: firstValue(resolvedSearchParams.category),
    minPrice: firstValue(resolvedSearchParams.minPrice),
    maxPrice: firstValue(resolvedSearchParams.maxPrice),
  }

  const [gearItems, categories] = await Promise.all([getGearItems(filters), getGearCategories()])
  const categoryNames = categories.map((item) => item.category)

  return (
    <div className="bg-background">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <BrowseFilters
            key={`${filters.name}-${filters.brand}-${filters.category}-${filters.minPrice}-${filters.maxPrice}-${firstValue(resolvedSearchParams.startDate)}-${firstValue(resolvedSearchParams.endDate)}`}
            categories={categoryNames}
            initialValues={{
              ...filters,
              startDate: firstValue(resolvedSearchParams.startDate),
              endDate: firstValue(resolvedSearchParams.endDate),
            }}
          />
        </aside>

        <GearGrid
          items={gearItems}
          title={filters.name || filters.category || filters.brand ? 'Filtered results' : 'All available gear'}
          description="Use the filters on the left to narrow the catalog before opening any item page."
          emptyMessage="No gear matched your filters."
          showCartAction
          startDate={firstValue(resolvedSearchParams.startDate)}
          endDate={firstValue(resolvedSearchParams.endDate)}
        />
      </div>
    </div>
  )
}