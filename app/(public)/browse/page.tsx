import type { Metadata } from 'next'
import BrowseCatalog from '../_components/browse-catalog'
import { getGearCategories, getGearItems } from '@/lib/gear'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Browse Gear Catalog',
  description: 'Filter and discover tents, sleeping bags, packs, and adventure equipment for rent.',
}

export default async function BrowsePage() {
  const [gearItems, categories] = await Promise.all([getGearItems(), getGearCategories()])

  return (
    <BrowseCatalog items={gearItems} categories={categories.map((item) => item.category)} />
  )
}