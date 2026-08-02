import GearGrid from '../_components/gear-grid'
import { getGearItems } from '@/lib/gear'

export const dynamic = 'force-dynamic'

export default async function GearPage() {
  const gearItems = await getGearItems()

  return (
    <GearGrid
      items={gearItems}
      title="Created gear"
      description="All gear listings created by providers are shown here in one place."
    />
  )
}
