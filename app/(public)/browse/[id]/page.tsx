import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarDays, CircleGauge, PackageSearch, Star } from 'lucide-react'
import { getGearItem, getPrimaryImage, formatPrice } from '@/lib/gear'
import GearDetailActions from '../../_components/gear-detail-actions'

type GearDetailPageProps = {
  params: Promise<{ id: string }>
  searchParams?: Record<string, string | string[] | undefined>
}

export async function generateMetadata({ params }: GearDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const gear = await getGearItem(id).catch(() => null)

  if (!gear) {
    return {
      title: 'Gear Not Found',
    }
  }

  return {
    title: `${gear.name} - Rental Details`,
    description: gear.description || `Rent ${gear.name} on GearUp.`,
  }
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? '' : value ?? ''
}

export default async function GearDetailPage({ params, searchParams }: GearDetailPageProps) {
  const { id } = await params
  const gear = await getGearItem(id).catch(() => null)

  if (!gear) {
    notFound()
  }

  const resolvedSearchParams = searchParams ?? {}

  return (
    <div className="bg-background py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-6 flex items-center justify-between gap-4 text-sm text-foreground/60">
          <div className="flex items-center gap-2">
            <Link href="/browse" className="font-medium text-primary hover:text-primary/80">
              Browse
            </Link>
            <span>/</span>
            <span>{gear.category}</span>
          </div>
          <Link href="/dashboard" className="font-medium text-primary hover:text-primary/80">
            My cart
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm">
              <div className="relative aspect-[16/10] bg-muted">
                {getPrimaryImage(gear) ? (
                  <Image src={getPrimaryImage(gear)} alt={gear.name} fill className="object-cover" priority />
                ) : (
                  <div className="absolute inset-0 bg-[linear-gradient(135deg,_rgba(176,47,0,0.18),_rgba(19,27,46,0.9))]" />
                )}
              </div>

              <div className="grid gap-4 border-t border-border p-5 sm:grid-cols-3">
                <Stat label="Category" value={gear.category} icon={<PackageSearch className="size-4" />} />
                <Stat label="Availability" value={`${gear.quantityAvail}/${gear.quantityTotal}`} icon={<CircleGauge className="size-4" />} />
                <Stat label="Reviews" value={String(gear.reviews.length)} icon={<Star className="size-4" />} />
              </div>
            </div>

            <div className="grid gap-4 rounded-[1.5rem] border border-border bg-card p-6 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Gear details</p>
                <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">{gear.name}</h1>
                <p className="mt-3 text-sm uppercase tracking-[0.2em] text-foreground/55">by {gear.brand}</p>
              </div>

              <div className="md:text-right">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-foreground/55">Price per day</p>
                <p className="mt-2 text-4xl font-bold text-foreground">৳{formatPrice(gear.pricePerDay)}</p>
                <p className="mt-2 text-sm text-foreground/60">Selected dates in the rental window determine the final subtotal.</p>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-card p-6">
              <h2 className="text-xl font-semibold text-foreground">Description</h2>
              <p className="mt-3 text-sm leading-7 text-foreground/70">{gear.description}</p>
            </div>

            <div className="rounded-[1.5rem] border border-border bg-card p-6">
              <h2 className="text-xl font-semibold text-foreground">Recent reviews</h2>
              <div className="mt-4 space-y-4">
                {gear.reviews.length > 0 ? (
                  gear.reviews.map((review, index) => (
                    <div key={`${review.comment}-${index}`} className="rounded-2xl border border-border bg-background p-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Star className="size-4 text-primary" />
                        {review.rating}/5
                      </div>
                      <p className="mt-2 text-sm leading-6 text-foreground/70">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-foreground/60">This item has no reviews yet.</p>
                )}
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            <GearDetailActions
              gear={gear}
              initialStartDate={firstValue(resolvedSearchParams.startDate)}
              initialEndDate={firstValue(resolvedSearchParams.endDate)}
            />

            <div className="rounded-[1.5rem] border border-border bg-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Rental snapshot</p>
              <ul className="mt-4 space-y-3 text-sm text-foreground/70">
                <li className="flex items-start gap-2">
                  <CalendarDays className="mt-0.5 size-4 text-primary" />
                  Use the dates above to calculate the rental window before checkout.
                </li>
                <li className="flex items-start gap-2">
                  <CircleGauge className="mt-0.5 size-4 text-primary" />
                  Only items with available stock can be added to the cart.
                </li>
                <li className="flex items-start gap-2">
                  <PackageSearch className="mt-0.5 size-4 text-primary" />
                  Review the details here, then return to the cart for payment.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-muted/60 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-foreground/55">
        {icon}
        {label}
      </div>
      <p className="mt-2 text-lg font-semibold text-foreground">{value}</p>
    </div>
  )
}