import BrowseFilters from '../_components/browse-filters'
import GearGrid from '../_components/gear-grid'
import { getGearCategories, getGearItems } from '@/lib/gear'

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
      <BrowseFilters
        categories={categoryNames}
        initialValues={{
          ...filters,
          startDate: firstValue(resolvedSearchParams.startDate),
          endDate: firstValue(resolvedSearchParams.endDate),
        }}
      />

      <GearGrid
        items={gearItems}
        title={filters.name || filters.category || filters.brand ? 'Filtered results' : 'All available gear'}
        description="Use the controls above to narrow the catalog before opening any item page."
        emptyMessage="No gear matched your filters."
        showCartAction
        startDate={firstValue(resolvedSearchParams.startDate)}
        endDate={firstValue(resolvedSearchParams.endDate)}
      />
    </div>
  )
}