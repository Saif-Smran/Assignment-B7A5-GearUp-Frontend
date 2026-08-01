'use client'

import type { ReactNode } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'
import { readAuthSession, type AuthSession } from '@/lib/auth'

type AuthGuardProps = {
  children: ReactNode
  allowedRoles?: string[]
  redirectTo?: string
  roleRedirects?: Record<string, string>
}

export default function AuthGuard({ children, allowedRoles, redirectTo = '/login', roleRedirects }: AuthGuardProps) {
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

  const allowedRoleSet = useMemo(() => new Set((allowedRoles ?? []).map((role) => role.toUpperCase())), [allowedRoles])

  useEffect(() => {
    if (session === undefined) {
      return
    }

    if (!session) {
      router.replace(`${redirectTo}?next=${encodeURIComponent(pathname ?? '/')}`)
      return
    }

    if (allowedRoleSet.size > 0) {
      const currentRole = (session.user.role ?? '').toUpperCase()

      if (!allowedRoleSet.has(currentRole)) {
        router.replace(roleRedirects?.[currentRole] ?? '/dashboard')
      }
    }
  }, [allowedRoleSet, pathname, redirectTo, roleRedirects, router, session])

  if (session === undefined) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4 text-sm text-foreground/70">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        Checking access...
      </div>
    )
  }

  if (!session) {
    return null
  }

  if (allowedRoleSet.size > 0) {
    const currentRole = (session.user.role ?? '').toUpperCase()
    if (!allowedRoleSet.has(currentRole)) {
      return null
    }
  }

  return <>{children}</>
}