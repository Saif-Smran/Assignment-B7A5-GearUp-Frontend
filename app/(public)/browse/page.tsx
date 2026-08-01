import BrowseCatalog from '../_components/browse-catalog'
import { getGearCategories, getGearItems } from '@/lib/gear'

export const dynamic = 'force-dynamic'

export default async function BrowsePage() {
  const [gearItems, categories] = await Promise.all([getGearItems(), getGearCategories()])

  return (
    <BrowseCatalog items={gearItems} categories={categories.map((item) => item.category)} />
  )
}