"use client"

import Link from 'next/link'
import { ChevronDown, Home, Compass, LogIn, UserPlus, LogOut } from 'lucide-react'
import { useState } from 'react'
import { usePathname } from 'next/navigation'

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const pathname = usePathname()

  // Demo user when logged in — replace with real session data
  const user = isLoggedIn
    ? {
        name: 'Explorer',
        initials: 'E',
        // avatarUrl: '/avatar.png' // optional
      }
    : null

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand */}
          <div className="col-start-1 flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <div className="text-2xl font-bold text-primary">GearUp</div>
            </Link>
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
            </div>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-4">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm font-medium text-card-foreground transition-colors hover:bg-accent"
                  aria-label="User menu"
                >
                  <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-medium">{user.initials}</div>
                  <ChevronDown size={16} className={isMenuOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
                </button>

                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-44 rounded-lg border border-border bg-popover p-1 shadow-lg">
                    <Link
                      href="/dashboard"
                      className="block rounded-md px-3 py-2 text-sm text-popover-foreground hover:bg-accent"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/profile"
                      className="block rounded-md px-3 py-2 text-sm text-popover-foreground hover:bg-accent"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <button
                      className="block w-full rounded-md px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10 inline-flex items-center gap-2"
                      onClick={() => {
                        setIsMenuOpen(false)
                        setIsLoggedIn(false)
                      }}
                    >
                      <LogOut size={14} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <button
                  onClick={() => setIsLoggedIn(true)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-foreground/90 hover:text-foreground"
                >
                  <LogIn size={16} />
                  Login
                </button>
                <Link href="/register" className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                  <UserPlus size={16} />
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
