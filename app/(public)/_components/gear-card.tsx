import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

interface GearCardProps {
  id?: number | string
  image: string
  category: string
  name: string
  price: string
  available?: boolean
}

export default function GearCard({ id, image, category, name, price, available = true }: GearCardProps) {
  return (
    <div className="group bg-card rounded-lg overflow-hidden shadow-md hover:shadow-lg transition-shadow relative">
      <div className="relative h-64 bg-muted overflow-hidden">
        <Image src={image} alt={name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
        {available && (
          <div className="absolute top-4 right-4 bg-card text-card-foreground px-3 py-1 rounded-full text-sm font-medium">
            AVAILABLE
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/30 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
          <Link href={id ? `/gear/${id}` : '#'} className="rounded-md bg-card/90 text-card-foreground px-4 py-2 font-medium hover:bg-card">
            View
          </Link>
          <button className="rounded-md bg-primary text-primary-foreground px-4 py-2 font-medium hover:opacity-95">Reserve</button>
        </div>
      </div>

      <div className="p-4">
        <p className="text-muted-foreground text-sm font-medium uppercase">{category}</p>
        <h3 className="text-lg font-bold text-card-foreground mt-2 mb-4">{name}</h3>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">FROM</p>
            <p className="text-lg font-bold text-card-foreground">{price}</p>
          </div>
          <button className="bg-foreground text-background p-3 rounded-lg hover:opacity-90 transition-colors">
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  )
}
