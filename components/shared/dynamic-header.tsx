"use client"

import { useEffect, useMemo } from 'react'
import { usePathname } from 'next/navigation'
import { Compass, ChevronRight } from 'lucide-react'

export function getRouteTitle(pathname: string | null): string {
  if (!pathname) return 'Outdoor Gear Rentals'
  if (pathname === '/') return 'Home'
  if (pathname === '/browse') return 'Browse Gear Catalog'
  if (pathname.startsWith('/browse/')) return 'Gear Details'
  if (pathname === '/login') return 'Log In'
  if (pathname === '/register') return 'Register Profile'
  if (pathname === '/me') return 'My Profile'
  if (pathname === '/payment') return 'Checkout & Payment'
  if (pathname === '/payment/success') return 'Payment Successful'
  if (pathname === '/payment/cancel') return 'Payment Cancelled'
  if (pathname === '/dashboard') return 'Customer Dashboard'
  if (pathname === '/dashboard/orders') return 'My Orders'
  if (pathname === '/dashboard/cart') return 'Shopping Cart'
  if (pathname === '/dashboard/provider') return 'Provider Dashboard'
  if (pathname === '/dashboard/provider/gear') return 'Add Gear Listing'
  if (pathname === '/dashboard/provider/gear/listings') return 'My Gear Listings'
  if (pathname === '/dashboard/provider/orders') return 'Provider Orders'
  if (pathname === '/dashboard/admin') return 'Admin Overview'
  if (pathname === '/dashboard/admin/users') return 'User Management'
  if (pathname === '/dashboard/admin/gear') return 'Gear Catalog Admin'
  if (pathname === '/dashboard/admin/rentals') return 'Rental Management'
  
  return 'GearUp'
}

export function useDynamicTitle(customTitle?: string) {
  const pathname = usePathname()

  const title = useMemo(() => {
    return customTitle || getRouteTitle(pathname)
  }, [pathname, customTitle])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.title = title ? `${title} | GearUp` : 'GearUp - Outdoor Gear Rentals'
    }
  }, [title])

  return title
}

export default function DynamicHeaderTitle({ customTitle }: { customTitle?: string }) {
  const pathname = usePathname()
  const title = useDynamicTitle(customTitle)

  if (pathname === '/') return null

  return (
    <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/50 px-3 py-1 text-xs font-semibold text-foreground/80 transition-all hover:bg-muted">
      <Compass className="size-3.5 text-primary animate-pulse" />
      <span>{title}</span>
    </div>
  )
}
