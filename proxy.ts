import { NextRequest, NextResponse } from 'next/server'

const AUTH_ROLE_COOKIE = 'gearup-auth-role'
const AUTH_PRESENT_COOKIE = 'gearup-auth-present'

const ROLE_LANDING_PATHS: Record<string, string> = {
  ADMIN: '/dashboard/admin',
  PROVIDER: '/dashboard/provider',
  CUSTOMER: '/dashboard',
}

function getLandingPath(role?: string | null) {
  return ROLE_LANDING_PATHS[(role ?? 'CUSTOMER').toUpperCase()] ?? '/dashboard'
}

function hasAuthSession(request: NextRequest) {
  return request.cookies.get(AUTH_PRESENT_COOKIE)?.value === '1'
}

function getAuthRole(request: NextRequest) {
  return request.cookies.get(AUTH_ROLE_COOKIE)?.value?.toUpperCase() ?? 'CUSTOMER'
}

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone()
  url.pathname = pathname
  url.search = ''
  return NextResponse.redirect(url)
}

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone()
  url.pathname = '/login'
  url.searchParams.set('next', `${request.nextUrl.pathname}${request.nextUrl.search}`)
  return NextResponse.redirect(url)
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const authenticated = hasAuthSession(request)
  const role = getAuthRole(request)

  if (pathname === '/login' || pathname === '/register') {
    if (authenticated) {
      const next = request.nextUrl.searchParams.get('next')
      const target = next && next.startsWith('/') && !next.startsWith('//') ? next : '/me'
      return redirectTo(request, target)
    }

    return NextResponse.next()
  }

  if (pathname === '/me' || pathname === '/dashboard' || pathname.startsWith('/payment')) {
    if (!authenticated) {
      return redirectToLogin(request)
    }

    if (pathname === '/dashboard' && role !== 'CUSTOMER') {
      return redirectTo(request, getLandingPath(role))
    }

    if (pathname.startsWith('/payment') && role !== 'CUSTOMER') {
      return redirectTo(request, getLandingPath(role))
    }

    return NextResponse.next()
  }

  if (pathname.startsWith('/dashboard/admin')) {
    if (!authenticated) {
      return redirectToLogin(request)
    }

    if (role !== 'ADMIN') {
      return redirectTo(request, getLandingPath(role))
    }

    return NextResponse.next()
  }

  if (pathname.startsWith('/dashboard/provider')) {
    if (!authenticated) {
      return redirectToLogin(request)
    }

    if (role !== 'PROVIDER') {
      return redirectTo(request, getLandingPath(role))
    }

    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/login', '/register', '/me', '/dashboard/:path*', '/payment/:path*'],
}

export default proxy