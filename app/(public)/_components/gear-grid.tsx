import GearCard from './gear-card'

const gearItems = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop',
    category: 'CYCLING',
    name: 'Apex Carbon Trail 500',
    price: '$45/day',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop',
    category: 'OUTDOOR',
    name: 'Summit Explorer 75L',
    price: '$18/day',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500&h=500&fit=crop',
    category: 'WATER SPORTS',
    name: 'HydroGlide iSUP Pro',
    price: '$35/day',
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
    category: 'WINTER',
    name: 'FrostBite Carving Pro',
    price: '$55/day',
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&h=500&fit=crop',
    category: 'GYM',
    name: 'IronGrip Select 50',
    price: '$12/day',
  },
  {
    id: 6,
    image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=500&h=500&fit=crop',
    category: 'OUTDOOR',
    name: 'LiteCloud 2P Tent',
    price: '$30/day',
  },
  {
    id: 7,
    image: 'https://images.unsplash.com/photo-1551958219-acbc608c6c4d?w=500&h=500&fit=crop',
    category: 'TEAM SPORTS',
    name: 'Velocity Match Ball',
    price: '$8/day',
  },
  {
    id: 8,
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&h=500&fit=crop',
    category: 'WATER SPORTS',
    name: 'RapidStream K1 Kayak',
    price: '$40/day',
  },
]

export default function GearGrid() {
  return (
    <section className="py-12 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {gearItems.map((item) => (
            <GearCard key={item.id} id={item.id} image={item.image} category={item.category} name={item.name} price={item.price} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <button className="border-2 border-border text-foreground px-8 py-3 rounded-lg font-medium hover:bg-muted transition-colors">
            View More Gear
          </button>
        </div>
      </div>
    </section>
  )
}
