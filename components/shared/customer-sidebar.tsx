'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { LayoutDashboard, Package, ShoppingCart } from 'lucide-react'
import AuthGuard from '@/components/shared/auth-guard'
import { cn } from '@/lib/utils'

export type CustomerTabType = 'overview' | 'orders' | 'cart'

const customerLinks = [
  {
    tab: 'overview' as CustomerTabType,
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    tab: 'orders' as CustomerTabType,
    label: 'My Ordered Products',
    icon: Package,
  },
  {
    tab: 'cart' as CustomerTabType,
    label: 'Cart',
    icon: ShoppingCart,
  },
]

export default function CustomerSidebarClient({
  activeTab,
  onTabChange,
  ordersCount,
  cartCount,
}: {
  activeTab?: CustomerTabType
  onTabChange?: (tab: CustomerTabType) => void
  ordersCount?: number
  cartCount?: number
}) {
  const pathname = usePathname()
  const router = useRouter()
  const searchParams = useSearchParams()

  const currentTab = activeTab || (searchParams.get('tab') as CustomerTabType) || 'overview'

  const handleSelect = (tab: CustomerTabType) => {
    if (onTabChange) {
      onTabChange(tab)
    } else {
      const params = new URLSearchParams(searchParams.toString())
      params.set('tab', tab)
      router.replace(`/dashboard?${params.toString()}`)
    }
  }

  return (
    <AuthGuard
      allowedRoles={['CUSTOMER']}
      roleRedirects={{
        ADMIN: '/dashboard/admin',
        PROVIDER: '/dashboard/provider',
      }}
    >
      <aside className="rounded-[1.5rem] border border-border bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:h-fit">
        <p className="px-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary">Customer panel</p>
        <nav className="mt-4 grid gap-2">
          {customerLinks.map((item) => {
            const isActive = currentTab === item.tab
            const Icon = item.icon
            const badgeCount = item.tab === 'orders' ? ordersCount : item.tab === 'cart' ? cartCount : undefined

            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => handleSelect(item.tab)}
                className={cn(
                  'flex items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all text-left',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-foreground/75 hover:bg-muted hover:text-foreground'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </div>
                {badgeCount !== undefined && badgeCount > 0 && (
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-bold',
                      isActive
                        ? 'bg-primary-foreground/20 text-primary-foreground'
                        : 'bg-primary/10 text-primary'
                    )}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </aside>
    </AuthGuard>
  )
}
