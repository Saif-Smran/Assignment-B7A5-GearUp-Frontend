'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ClipboardList, LayoutDashboard, Package2, PlusCircle } from 'lucide-react'
import AuthGuard from '@/components/shared/auth-guard'
import { cn } from '@/lib/utils'

const providerLinks = [
  {
    href: '/dashboard/provider',
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    href: '/dashboard/provider/gear',
    label: 'Add gear',
    icon: PlusCircle,
  },
  {
    href: '/dashboard/provider/gear/listings',
    label: 'My listings',
    icon: Package2,
  },
  {
    href: '/dashboard/provider/orders',
    label: 'Orders',
    icon: ClipboardList,
  },
]

export default function ProviderSidebarClient() {
  const pathname = usePathname()

  return (
    <AuthGuard
      allowedRoles={['PROVIDER']}
      roleRedirects={{
        CUSTOMER: '/dashboard',
        ADMIN: '/dashboard/admin',
      }}
    >
      <aside className="rounded-[1.5rem] border border-border bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:h-fit">
        <p className="px-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary">Provider panel</p>
        <nav className="mt-4 grid gap-2">
          {providerLinks.map((item) => {
            const isActive =
              item.href === '/dashboard/provider' || item.href === '/dashboard/provider/gear'
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`)
            const Icon = item.icon

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition-colors',
                  isActive ? 'bg-primary text-primary-foreground' : 'text-foreground/75 hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>
      </aside>
    </AuthGuard>
  )
}
