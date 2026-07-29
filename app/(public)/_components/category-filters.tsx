'use client'

import { useState } from 'react'

const categories = ['ALL GEAR', 'OUTDOOR', 'CYCLING', 'WATER SPORTS', 'WINTER', 'GYM', 'TEAM SPORTS']

export default function CategoryFilters() {
  const [activeCategory, setActiveCategory] = useState('ALL GEAR')

  return (
    <section className="bg-card py-6 border-b border-border">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex gap-4 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-6 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                activeCategory === category
                  ? 'bg-foreground text-background'
                  : 'border-2 border-border text-foreground hover:bg-muted'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
