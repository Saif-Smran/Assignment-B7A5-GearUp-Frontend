'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Compass,
  LayoutDashboard,
  LoaderCircle,
  Package,
  PackageSearch,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  User,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { readAuthSession, type AuthSession } from '@/lib/auth'
import {
  calculateCartTotal,
  calculateRentalDays,
  clearCart,
  readCartItems,
  removeCartItem,
  subscribeCartChanges,
  updateCartQuantity,
  type CartItem,
} from '@/lib/cart'
import { getUserRentals, type RentalOrder } from '@/lib/payments'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

type TabType = 'overview' | 'orders' | 'cart'

function DashboardContent() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const initialTab = (searchParams.get('tab') as TabType) || 'overview'

  const tabTitle = useMemo(() => {
    if (initialTab === 'orders') return 'My Orders'
    if (initialTab === 'cart') return 'Shopping Cart'
    return 'Customer Dashboard'
  }, [initialTab])

  useDynamicTitle(tabTitle)

  const [activeTab, setActiveTab] = useState<TabType>(
    ['overview', 'orders', 'cart'].includes(initialTab) ? initialTab : 'overview'
  )

  const [session, setSession] = useState<AuthSession | null>(null)
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [orders, setOrders] = useState<RentalOrder[]>([])
  const [loadingOrders, setLoadingOrders] = useState<boolean>(true)
  const [ordersError, setOrdersError] = useState<string | null>(null)

  // Sync tab with URL
  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab)
    const params = new URLSearchParams(searchParams.toString())
    params.set('tab', tab)
    router.replace(`${pathname}?${params.toString()}`)
  }

  // Load auth session
  useEffect(() => {
    const currentSession = readAuthSession()
    setSession(currentSession)

    const syncSession = () => setSession(readAuthSession())
    window.addEventListener('storage', syncSession)
    window.addEventListener('gearup-auth-change', syncSession as EventListener)

    return () => {
      window.removeEventListener('storage', syncSession)
      window.removeEventListener('gearup-auth-change', syncSession as EventListener)
    }
  }, [])

  // Sync local cart items
  useEffect(() => {
    const syncCart = () => setCartItems(readCartItems())
    syncCart()
    return subscribeCartChanges(syncCart)
  }, [])

  // Fetch ordered products using GET /api/rentals/user/:userId
  const fetchOrders = async (userId: string) => {
    setLoadingOrders(true)
    setOrdersError(null)
    try {
      const data = await getUserRentals(userId)
      setOrders(data)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load ordered products'
      setOrdersError(message)
      toast.error(message)
    } finally {
      setLoadingOrders(false)
    }
  }

  useEffect(() => {
    if (session?.user?.id) {
      fetchOrders(session.user.id)
    } else {
      setLoadingOrders(false)
    }
  }, [session?.user?.id])

  const cartTotal = useMemo(() => calculateCartTotal(cartItems), [cartItems])

  const activeOrdersCount = useMemo(() => {
    return orders.filter((o) =>
      ['PAID', 'CONFIRMED', 'PICKED_UP', 'PLACED'].includes(o.status.toUpperCase())
    ).length
  }, [orders])

  const sidebarLinks = [
    {
      id: 'overview' as TabType,
      label: 'Overview',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'orders' as TabType,
      label: 'My Ordered Products',
      icon: Package,
      badge: orders.length > 0 ? orders.length : null,
    },
    {
      id: 'cart' as TabType,
      label: 'Cart',
      icon: ShoppingCart,
      badge: cartItems.length > 0 ? cartItems.length : null,
    },
  ]

  return (
    <div className="bg-background py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* SIDEBAR */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:h-fit">
            {/* Customer Profile Card */}
            <div className="rounded-[1.75rem] border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 font-bold text-primary">
                  {session?.user?.name
                    ? session.user.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()
                    : 'CU'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h2 className="truncate text-base font-bold text-foreground">
                      {session?.user?.name ?? 'Customer'}
                    </h2>
                  </div>
                  <p className="truncate text-xs text-foreground/60">{session?.user?.email}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-xs">
                <span className="font-semibold text-foreground/60">Account Role</span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 font-bold uppercase text-primary">
                  {session?.user?.role ?? 'CUSTOMER'}
                </span>
              </div>
            </div>

            {/* Sidebar Navigation */}
            <div className="rounded-[1.75rem] border border-border bg-card p-4 shadow-sm">
              <p className="px-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                Customer Menu
              </p>

              <nav className="mt-3 grid gap-1.5">
                {sidebarLinks.map((item) => {
                  const isActive = activeTab === item.id
                  const Icon = item.icon

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabChange(item.id)}
                      className={cn(
                        'flex items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-semibold transition-all',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-sm'
                          : 'text-foreground/75 hover:bg-muted hover:text-foreground'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="size-4 shrink-0" />
                        <span>{item.label}</span>
                      </div>
                      {item.badge !== null && (
                        <span
                          className={cn(
                            'rounded-full px-2 py-0.5 text-xs font-bold',
                            isActive
                              ? 'bg-primary-foreground/20 text-primary-foreground'
                              : 'bg-primary/10 text-primary'
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  )
                })}
              </nav>

              <div className="my-4 border-t border-border/60" />

              {/* Quick Actions */}
              <div className="grid gap-2">
                <Button asChild variant="outline" size="sm" className="w-full justify-start rounded-xl text-xs font-semibold">
                  <Link href="/browse">
                    <Compass className="mr-2 size-3.5" />
                    Browse Catalog
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="w-full justify-start rounded-xl text-xs font-semibold">
                  <Link href="/me">
                    <User className="mr-2 size-3.5" />
                    My Profile
                  </Link>
                </Button>
              </div>
            </div>
          </aside>

          {/* MAIN CONTENT AREA */}
          <main className="space-y-6">
            {/* Tab 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="rounded-[1.75rem] border border-border bg-card p-6 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Overview</span>
                  <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">Dashboard Overview</h1>
                  <p className="mt-1 text-sm text-foreground/65">
                    Welcome to your customer portal. Track your gear reservations, rental history, and active cart.
                  </p>
                </div>

                {/* Quick Metrics */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <StatCard
                    title="Total Orders"
                    value={orders.length.toString()}
                    subtitle="All time rental orders"
                    icon={<ShoppingBag className="size-5 text-primary" />}
                    onClick={() => handleTabChange('orders')}
                  />
                  <StatCard
                    title="Active Rentals"
                    value={activeOrdersCount.toString()}
                    subtitle="Confirmed or in-progress"
                    icon={<Clock className="size-5 text-amber-500" />}
                    onClick={() => handleTabChange('orders')}
                  />
                  <StatCard
                    title="Items in Cart"
                    value={cartItems.length.toString()}
                    subtitle={cartItems.length > 0 ? `Subtotal: ৳${cartTotal.toLocaleString('en-IN')}` : 'Cart is empty'}
                    icon={<ShoppingCart className="size-5 text-indigo-500" />}
                    onClick={() => handleTabChange('cart')}
                  />
                  <StatCard
                    title="Account Status"
                    value={session?.user?.status ?? 'ACTIVE'}
                    subtitle="Verified customer"
                    icon={<ShieldCheck className="size-5 text-emerald-500" />}
                  />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                  {/* Recent Orders Preview */}
                  <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm lg:col-span-2">
                    <div className="flex items-center justify-between border-b border-border pb-4">
                      <div>
                        <h2 className="text-lg font-semibold text-foreground">Recent Ordered Products</h2>
                        <p className="text-xs text-foreground/60">Your latest rental order history</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs font-semibold text-primary hover:text-primary"
                        onClick={() => handleTabChange('orders')}
                      >
                        View All Orders
                        <ArrowRight className="ml-1 size-3.5" />
                      </Button>
                    </div>

                    <div className="mt-4 space-y-3">
                      {loadingOrders ? (
                        <div className="flex items-center justify-center py-8 text-sm text-foreground/60">
                          <LoaderCircle className="mr-2 size-4 animate-spin" />
                          Loading recent orders...
                        </div>
                      ) : orders.length > 0 ? (
                        orders.slice(0, 3).map((order) => (
                          <div
                            key={order.id}
                            className="flex flex-col gap-3 rounded-2xl border border-border/70 bg-background/50 p-4 transition-colors hover:bg-background sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-semibold text-foreground">
                                  Order #{order.id.slice(0, 8)}...
                                </span>
                                <StatusBadge status={order.status} />
                              </div>
                              <p className="mt-1 text-xs text-foreground/60">
                                Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { dateStyle: 'medium' })}
                                {order.items && order.items.length > 0 ? ` • ${order.items.length} item(s)` : ''}
                              </p>
                            </div>
                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                              <span className="text-sm font-bold text-foreground">
                                ৳{Number(order.totalAmount ?? 0).toLocaleString('en-IN')}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                className="h-8 rounded-full text-xs font-medium"
                                onClick={() => handleTabChange('orders')}
                              >
                                Details
                              </Button>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="py-8 text-center text-sm text-foreground/60">
                          No orders placed yet. Explore our gear inventory to rent!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cart Quick Summary */}
                  <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
                    <h2 className="text-lg font-semibold text-foreground">Cart Quick Action</h2>
                    <p className="text-xs text-foreground/60">Items currently reserved in your local cart</p>

                    <div className="mt-4 space-y-3">
                      {cartItems.length > 0 ? (
                        <>
                          <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                            {cartItems.map((item) => (
                              <div
                                key={`${item.gearId}:${item.startDate}:${item.endDate}`}
                                className="flex items-center gap-3 rounded-xl bg-muted/60 p-2.5 text-xs"
                              >
                                {item.image ? (
                                  <Image
                                    src={item.image}
                                    alt={item.name}
                                    width={40}
                                    height={40}
                                    className="size-10 rounded-lg object-cover"
                                  />
                                ) : (
                                  <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
                                    <Package className="size-5 text-foreground/40" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="truncate font-semibold text-foreground">{item.name}</p>
                                  <p className="text-foreground/60">
                                    Qty: {item.quantity} • ৳{Number(item.pricePerDay).toLocaleString('en-IN')}/day
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="border-t border-border pt-3">
                            <div className="flex items-center justify-between text-sm font-semibold">
                              <span>Total Amount</span>
                              <span className="text-primary">৳{cartTotal.toLocaleString('en-IN')}</span>
                            </div>
                            <div className="mt-3 grid gap-2">
                              <Button asChild className="w-full rounded-full text-xs font-semibold">
                                <Link href="/payment">Proceed to Payment</Link>
                              </Button>
                              <Button
                                variant="outline"
                                className="w-full rounded-full text-xs font-semibold"
                                onClick={() => handleTabChange('cart')}
                              >
                                Manage Cart
                              </Button>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="py-6 text-center text-xs text-foreground/60">
                          Your cart is empty. Browse gear to add items to your rental list.
                          <Button
                            asChild
                            size="sm"
                            className="mt-4 w-full rounded-full text-xs font-semibold"
                          >
                            <Link href="/browse">Browse Inventory</Link>
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: MY ORDERED PRODUCTS */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 rounded-[1.75rem] border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                      Order Ledger (`GET /api/rentals/user/:userId`)
                    </p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">My Ordered Products</h1>
                    <p className="mt-1 text-sm text-foreground/65">
                      Track and review all gear rentals you have reserved or completed.
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full text-xs font-semibold"
                      onClick={() => session?.user?.id && fetchOrders(session.user.id)}
                      disabled={loadingOrders}
                    >
                      <RefreshCw className={`mr-1.5 size-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
                      Refresh Orders
                    </Button>
                    <Button asChild size="sm" className="rounded-full text-xs font-semibold">
                      <Link href="/browse">Rent More Gear</Link>
                    </Button>
                  </div>
                </div>

                {/* Error banner */}
                {ordersError && (
                  <div className="flex items-center justify-between rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                    <span>{ordersError}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 rounded-full border-destructive/40 text-xs"
                      onClick={() => session?.user?.id && fetchOrders(session.user.id)}
                    >
                      Retry
                    </Button>
                  </div>
                )}

                {/* Orders list / loading / empty */}
                {loadingOrders ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[1.75rem] border border-border bg-card p-12 text-foreground/70">
                    <LoaderCircle className="size-8 animate-spin text-primary" />
                    <p className="mt-4 text-sm font-medium">Fetching your ordered products from backend...</p>
                  </div>
                ) : orders.length > 0 ? (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <article
                        key={order.id}
                        className="overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
                      >
                        {/* Order header */}
                        <div className="flex flex-col gap-3 border-b border-border bg-muted/40 p-5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="font-mono text-base font-bold text-foreground">
                                Order #{order.id}
                              </span>
                              <StatusBadge status={order.status} />
                            </div>
                            <p className="text-xs text-foreground/60">
                              Placed on{' '}
                              {new Date(order.createdAt).toLocaleString('en-US', {
                                dateStyle: 'full',
                                timeStyle: 'short',
                              })}
                            </p>
                          </div>

                          <div className="rounded-2xl border border-border bg-background px-4 py-2.5 text-right sm:text-right">
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-foreground/50">
                              Total Paid / Amount
                            </span>
                            <p className="text-lg font-extrabold text-foreground">
                              ৳{Number(order.totalAmount ?? 0).toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>

                        {/* Order items */}
                        <div className="divide-y divide-border/60 p-5">
                          {order.items && order.items.length > 0 ? (
                            order.items.map((item, idx) => {
                              const gearName = item.gearItem?.name ?? `Gear Item #${item.gearItemId ?? idx + 1}`
                              const gearCategory = item.gearItem?.category ?? 'OUTDOOR GEAR'
                              const gearBrand = item.gearItem?.brand ?? 'GearUp Approved'
                              const gearImg = item.gearItem?.images?.[0] ?? item.gearItem?.image

                              return (
                                <div
                                  key={item.id ?? idx}
                                  className="flex flex-col gap-4 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                                >
                                  <div className="flex items-start gap-4">
                                    <div className="size-16 overflow-hidden rounded-2xl bg-muted shrink-0">
                                      {gearImg ? (
                                        <Image
                                          src={gearImg}
                                          alt={gearName}
                                          width={64}
                                          height={64}
                                          className="size-full object-cover"
                                        />
                                      ) : (
                                        <div className="flex size-full items-center justify-center text-foreground/40">
                                          <Package className="size-7" />
                                        </div>
                                      )}
                                    </div>
                                    <div className="space-y-1">
                                      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                                        {gearCategory}
                                      </span>
                                      <h3 className="text-base font-bold text-foreground">{gearName}</h3>
                                      <p className="text-xs text-foreground/60">Brand: {gearBrand}</p>
                                      {item.startDate && item.endDate && (
                                        <div className="mt-1 flex items-center gap-1.5 text-xs text-foreground/70">
                                          <CalendarDays className="size-3.5 text-primary" />
                                          <span>
                                            {item.startDate} to {item.endDate} (
                                            {calculateRentalDays(item.startDate, item.endDate)} days)
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  </div>

                                  <div className="flex items-center justify-between gap-6 sm:justify-end text-right">
                                    <div>
                                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/50">
                                        Quantity
                                      </span>
                                      <p className="text-sm font-semibold text-foreground">{item.quantity} unit(s)</p>
                                    </div>
                                    <div>
                                      <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-foreground/50">
                                        Subtotal
                                      </span>
                                      <p className="text-base font-bold text-foreground">
                                        ৳{Number(item.subtotal ?? 0).toLocaleString('en-IN')}
                                      </p>
                                    </div>
                                  </div>
                                </div>
                              )
                            })
                          ) : (
                            <p className="py-2 text-xs italic text-foreground/60">
                              Order details processed by server.
                            </p>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-[1.75rem] border border-dashed border-border bg-card p-12 text-center">
                    <PackageSearch className="mx-auto size-12 text-primary/70" />
                    <h3 className="mt-4 text-2xl font-bold text-foreground">No ordered products found</h3>
                    <p className="mx-auto mt-2 max-w-md text-sm text-foreground/60">
                      You haven't placed any rental orders yet. Search our inventory and reserve items for your upcoming trip!
                    </p>
                    <Button asChild className="mt-6 rounded-full px-6 text-sm font-semibold">
                      <Link href="/browse">
                        Browse Gear Catalog
                        <ArrowRight className="ml-2 size-4" />
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: CART */}
            {activeTab === 'cart' && (
              <div className="space-y-6">
                <div className="flex flex-col gap-4 rounded-[1.75rem] border border-border bg-card p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Customer Cart</p>
                    <h1 className="mt-1 text-3xl font-bold tracking-tight text-foreground">My Rental Cart</h1>
                    <p className="mt-1 text-sm text-foreground/65">
                      Items added from the catalog are stored locally before you proceed to payment checkout.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Button asChild variant="outline" className="h-10 rounded-full px-4 text-xs font-semibold">
                      <Link href="/browse">Continue browsing</Link>
                    </Button>
                    <Button
                      asChild
                      className="h-10 rounded-full px-4 text-xs font-semibold"
                      disabled={cartItems.length === 0}
                    >
                      <Link href="/payment">Proceed to payment</Link>
                    </Button>
                  </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
                  <section className="space-y-4">
                    {cartItems.length > 0 ? (
                      cartItems.map((item) => {
                        const rentalDays = calculateRentalDays(item.startDate, item.endDate)
                        const subtotal = Number(item.pricePerDay) * rentalDays * item.quantity

                        return (
                          <article
                            key={`${item.gearId}:${item.startDate}:${item.endDate}`}
                            className="overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-sm"
                          >
                            <div className="grid gap-4 p-5 sm:grid-cols-[120px_1fr]">
                              <div className="overflow-hidden rounded-2xl bg-muted">
                                {item.image ? (
                                  <Image
                                    src={item.image}
                                    alt={item.name}
                                    width={120}
                                    height={120}
                                    className="size-full object-cover"
                                  />
                                ) : null}
                              </div>

                              <div className="space-y-4">
                                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                                  <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">
                                      {item.category}
                                    </p>
                                    <h3 className="mt-1 text-2xl font-semibold text-foreground">{item.name}</h3>
                                    <p className="text-sm text-foreground/60">{item.brand}</p>
                                  </div>
                                  <div className="rounded-2xl bg-muted px-4 py-3 text-right">
                                    <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">Subtotal</p>
                                    <p className="text-lg font-semibold text-foreground">
                                      ৳{subtotal.toLocaleString('en-IN')}
                                    </p>
                                  </div>
                                </div>

                                <p className="text-sm leading-6 text-foreground/65">
                                  {item.availableQuantity} units available when added to cart.
                                </p>

                                <div className="grid gap-3 md:grid-cols-3">
                                  <Field label="Quantity" value={String(item.quantity)} />
                                  <Field
                                    label="Start"
                                    value={item.startDate}
                                    icon={<CalendarDays className="size-4 text-primary" />}
                                  />
                                  <Field
                                    label="End"
                                    value={item.endDate}
                                    icon={<CalendarDays className="size-4 text-primary" />}
                                  />
                                </div>

                                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                  <Button
                                    variant="outline"
                                    className="h-10 rounded-full px-4 text-sm font-semibold"
                                    onClick={() => removeCartItem(item.gearId, item.startDate, item.endDate)}
                                  >
                                    <Trash2 className="mr-2 size-4" />
                                    Remove
                                  </Button>

                                  <div className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5">
                                    <button
                                      type="button"
                                      className="rounded-full px-2 py-1 text-sm font-semibold text-foreground hover:bg-muted"
                                      onClick={() =>
                                        updateCartQuantity(
                                          item.gearId,
                                          item.startDate,
                                          item.endDate,
                                          item.quantity - 1
                                        )
                                      }
                                    >
                                      -
                                    </button>
                                    <span className="min-w-6 text-center text-sm font-semibold text-foreground">
                                      {item.quantity}
                                    </span>
                                    <button
                                      type="button"
                                      className="rounded-full px-2 py-1 text-sm font-semibold text-foreground hover:bg-muted"
                                      onClick={() =>
                                        updateCartQuantity(
                                          item.gearId,
                                          item.startDate,
                                          item.endDate,
                                          item.quantity + 1
                                        )
                                      }
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </article>
                        )
                      })
                    ) : (
                      <div className="rounded-[1.75rem] border border-dashed border-border bg-card p-10 text-center">
                        <ShoppingCart className="mx-auto size-10 text-primary" />
                        <h3 className="mt-4 text-2xl font-semibold text-foreground">Your cart is empty</h3>
                        <p className="mt-2 text-sm text-foreground/60">
                          Browse the inventory and pick rental dates to build an order.
                        </p>
                        <Button asChild className="mt-6 h-11 rounded-full px-5 text-sm font-semibold">
                          <Link href="/browse">
                            Browse gear
                            <ArrowRight className="ml-2 size-4" />
                          </Link>
                        </Button>
                      </div>
                    )}
                  </section>

                  <aside className="space-y-4">
                    <div className="rounded-[1.5rem] border border-border bg-card p-6 shadow-sm">
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Order summary</p>
                      <div className="mt-4 space-y-3 text-sm text-foreground/70">
                        <SummaryRow label="Items" value={`${cartItems.length}`} />
                        <SummaryRow label="Total" value={`৳${cartTotal.toLocaleString('en-IN')}`} emphasis />
                      </div>

                      <div className="mt-6 flex flex-col gap-3">
                        <Button
                          asChild
                          className="h-11 rounded-full px-5 text-sm font-semibold"
                          disabled={cartItems.length === 0}
                        >
                          <Link href="/payment">Proceed to payment</Link>
                        </Button>
                        <Button
                          variant="outline"
                          className="h-11 rounded-full px-5 text-sm font-semibold"
                          disabled={cartItems.length === 0}
                          onClick={() => {
                            clearCart()
                            toast.info('Cart cleared')
                          }}
                        >
                          Clear cart
                        </Button>
                      </div>
                    </div>
                  </aside>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default function CustomerDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center px-4 text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-5 animate-spin text-primary" />
          Loading customer dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  )
}

function StatCard({
  title,
  value,
  subtitle,
  icon,
  onClick,
}: {
  title: string
  value: string
  subtitle: string
  icon: React.ReactNode
  onClick?: () => void
}) {
  return (
    <div
      onClick={onClick}
      className={`rounded-[1.5rem] border border-border bg-card p-5 shadow-sm transition-all ${
        onClick ? 'cursor-pointer hover:border-primary/50 hover:shadow-md' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-foreground/55">{title}</span>
        <div className="rounded-xl bg-muted p-2">{icon}</div>
      </div>
      <p className="mt-2 text-3xl font-extrabold tracking-tight text-foreground">{value}</p>
      <p className="mt-1 text-xs text-foreground/60">{subtitle}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const upper = (status ?? 'PLACED').toUpperCase()
  let color = 'bg-amber-500/10 text-amber-600 border-amber-500/20'

  if (['PAID', 'CONFIRMED'].includes(upper)) {
    color = 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
  } else if (upper === 'PICKED_UP') {
    color = 'bg-blue-500/10 text-blue-600 border-blue-500/20'
  } else if (upper === 'RETURNED') {
    color = 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20'
  } else if (upper === 'CANCELLED') {
    color = 'bg-rose-500/10 text-rose-600 border-rose-500/20'
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider ${color}`}
    >
      {upper}
    </span>
  )
}

function Field({ label, value, icon }: { label: string; value: string; icon?: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-muted/60 px-4 py-3">
      <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-foreground">
        {icon}
        {value}
      </p>
    </div>
  )
}

function SummaryRow({ label, value, emphasis = false }: { label: string; value: string; emphasis?: boolean }) {
  return (
    <div
      className={`flex items-center justify-between gap-4 rounded-2xl ${
        emphasis ? 'bg-muted px-4 py-4' : 'bg-background px-4 py-3'
      }`}
    >
      <span className={`text-sm ${emphasis ? 'font-semibold text-foreground' : ''}`}>{label}</span>
      <span className={`text-sm ${emphasis ? 'font-bold text-foreground' : 'font-semibold text-foreground'}`}>
        {value}
      </span>
    </div>
  )
}