"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Search, MapPin, Calendar } from 'lucide-react'

export default function HeroSection() {
  const router = useRouter()
  const [location, setLocation] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (location) params.set('location', location)
    if (startDate) params.set('start', startDate)
    if (endDate) params.set('end', endDate)
    router.push(`/browse?${params.toString()}`)
  }

  function onQuickFill() {
    setLocation('Yosemite, CA')
    setStartDate('2026-08-01')
    setEndDate('2026-08-05')
  }

  return (
    <section
      className="relative h-130 md:h-160 bg-cover bg-center flex items-center"
      style={{
        backgroundImage:
          'linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url("https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=900&fit=crop")',
      }}
    >
      <div className="w-full">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-4 text-white drop-shadow">Equip Your Next Adventure.</h1>
          <p className="text-lg md:text-xl mb-8 text-white/90">Rent professional-grade outdoor gear for weekend warriors and tactical explorers. Dependable performance, delivered to your door.</p>

          {/* Pill Search */}
          <div className="mx-auto max-w-4xl">
            <form onSubmit={onSubmit} className="bg-white/95 dark:bg-card rounded-full shadow-xl p-1 flex flex-col md:flex-row items-center gap-2 md:gap-0 overflow-hidden">
              <label className="flex-1 md:flex-[1_1_0%] flex items-center gap-3 px-4 py-3 md:py-4">
                <MapPin size={20} className="text-muted-foreground" />
                <input
                  aria-label="Location"
                  placeholder="Where are you headed?"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-transparent outline-none text-foreground placeholder-muted-foreground"
                />
              </label>

              <div className="hidden md:flex items-center border-l border-border px-4 h-full gap-3">
                {/* <Calendar size={20} className="text-muted-foreground" /> */}
                <input
                  aria-label="Start date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="ml-3 bg-transparent outline-none text-foreground placeholder-muted-foreground"
                  placeholder="Start date"
                />
                <span className="text-muted-foreground"> to </span>
                <input
                  aria-label="End date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-transparent outline-none text-foreground placeholder-muted-foreground"
                />
              </div>

              {/* Mobile date inputs */}
              <div className="md:hidden px-4 w-full mt-2 flex gap-2">
                <input
                  aria-label="Start date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-1/2 bg-transparent outline-none text-foreground placeholder-muted-foreground p-2 rounded"
                />
                <input
                  aria-label="End date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-1/2 bg-transparent outline-none text-foreground placeholder-muted-foreground p-2 rounded"
                />
              </div>

              <button type="submit" className="bg-primary text-primary-foreground rounded-full px-6 py-3 md:py-4 md:px-8 font-medium flex items-center gap-3 mr-1 ml-auto">
                <Search size={18} />
                <span>Search Gear</span>
              </button>
            </form>

            <div className="mt-3 flex justify-center gap-3">
              <button type="button" onClick={onQuickFill} className="text-sm text-background hover:text-foreground">
                Quick sample search
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
