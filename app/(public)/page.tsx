import type { Metadata } from 'next'
import CategoryFilters from './_components/category-filters'
import GearGrid from './_components/gear-grid'
import HeroSection from './_components/hero-section'
import { getGearCategories, getGearItems } from '@/lib/gear'

export const metadata: Metadata = {
  title: 'Home - Explore Outdoor Gear Rentals',
  description: 'Rent premium outdoor gear with fast delivery and seamless booking.',
}

export default async function Home() {
  const [categories, gearItems] = await Promise.all([getGearCategories(), getGearItems()])
  const categoryNames = categories.map((item) => item.category)

  return (
    <div className="bg-background">
      <HeroSection categories={categoryNames} />
      <CategoryFilters categories={categoryNames} />
      <GearGrid items={gearItems.slice(0, 6)} title="Featured gear" description="A quick look at the inventory backing the rental flow." />
    </div>
  )
}
