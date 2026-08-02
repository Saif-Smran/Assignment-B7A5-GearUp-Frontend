'use client'

import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'
import { readAuthSession, type AuthSession } from '@/lib/auth'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [session, setSession] = useState<AuthSession | null | undefined>(undefined)

  useEffect(() => {
    const syncSession = () => setSession(readAuthSession())

    syncSession()
    window.addEventListener('storage', syncSession)
    window.addEventListener('gearup-auth-change', syncSession as EventListener)

    return () => {
      window.removeEventListener('storage', syncSession)
      window.removeEventListener('gearup-auth-change', syncSession as EventListener)
    }
  }, [])

  useEffect(() => {
    if (session === undefined) {
      return
    }

    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname ?? '/dashboard')}`)
      return
    }

    const role = (session.user.role ?? 'CUSTOMER').toUpperCase()
    const expectedPath = role === 'PROVIDER' ? '/dashboard/provider' : role === 'ADMIN' ? '/dashboard/admin' : '/dashboard'
    const isAllowedPath = pathname === expectedPath || pathname.startsWith(`${expectedPath}/`)

    if (!isAllowedPath) {
      router.replace(expectedPath)
    }
  }, [pathname, router, session])

  if (session === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4 text-sm text-foreground/70">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        Loading dashboard...
      </div>
    )
  }

  if (!session) {
    return null
  }

  return <>{children}</>
}