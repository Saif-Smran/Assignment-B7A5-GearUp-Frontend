"use client"

import Link from 'next/link'
import { ChevronDown, Compass, Home, LogOut, PackageSearch, User, UserPlus } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { clearAuthSession, readAuthSession, type AuthSession } from '@/lib/auth'
import { toast } from 'sonner'

import DynamicHeaderTitle from '@/components/shared/dynamic-header'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [session, setSession] = useState<AuthSession | null>(null)
  const pathname = usePathname()
  const router = useRouter()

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

  const user = useMemo(() => {
    if (!session?.user) {
      return null
    }

    const initials = session.user.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('')

    return {
      ...session.user,
      initials: initials || 'U',
    }
  }, [session])

  const handleLogout = () => {
    clearAuthSession()
    setSession(null)
    setIsMenuOpen(false)
    toast.success('Logged out successfully')
    router.push('/')
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="col-start-1 flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="font-heading text-2xl font-bold text-primary">GearUp</div>
            </Link>
            <DynamicHeaderTitle />
          </div>

          <div className="col-start-2 hidden md:flex justify-center">
            <div className="flex items-center gap-6">
              <Link
                href="/"
                className={`inline-flex items-center gap-2 text-sm transition-colors ${
                  pathname === '/' ? 'text-primary border-b-2 border-primary pb-1 font-medium' : 'text-foreground/80 hover:text-primary'
                }`}
                aria-current={pathname === '/' ? 'page' : undefined}
              >
                <Home size={16} />
                Home
              </Link>

              <Link
                href="/browse"
                className={`inline-flex items-center gap-2 text-sm transition-colors ${
                  pathname?.startsWith('/browse') ? 'text-primary border-b-2 border-primary pb-1 font-medium' : 'text-foreground/80 hover:text-primary'
                }`}
                aria-current={pathname?.startsWith('/browse') ? 'page' : undefined}
              >
                <Compass size={16} />
                Browse
              </Link>

              {/* <Link
                href="/gear"
                className={`inline-flex items-center gap-2 text-sm transition-colors ${
                  pathname === '/gear' ? 'text-primary border-b-2 border-primary pb-1 font-medium' : 'text-foreground/80 hover:text-primary'
                }`}
                aria-current={pathname === '/gear' ? 'page' : undefined}
              >
                <PackageSearch size={16} />
                Gear
              </Link> */}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm font-medium text-card-foreground transition-colors hover:bg-accent"
                  aria-label="User menu"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-medium text-primary-foreground">{user.initials}</div>
                  <ChevronDown size={16} className={isMenuOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>

                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-lg border border-border bg-popover p-1 shadow-lg">
                    <Link
                      href="/me"
                      className="block rounded-md px-3 py-2 text-sm text-popover-foreground hover:bg-accent"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      My profile
                    </Link>
                    <Link
                      href="/dashboard"
                      className="block rounded-md px-3 py-2 text-sm text-popover-foreground hover:bg-accent"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <div className="my-1 h-px bg-border" />
                    <button
                      className="inline-flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10"
                      onClick={() => {
                        handleLogout()
                      }}
                    >
                      <LogOut size={14} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm">
                  <Link href="/login" className="items-center gap-2">
                    <User size={16} />
                    Login
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/register" className="items-center gap-2">
                    <UserPlus size={16} />
                    Register
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
