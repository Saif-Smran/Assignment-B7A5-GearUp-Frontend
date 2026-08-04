'use client'

import Link from 'next/link'
import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { LoaderCircle, PencilLine, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { GEAR_CATEGORIES, type GearCategory } from '@/lib/gear'
import { createProviderGear, getProviderInventory, updateProviderGear, type ProviderGearInput } from '@/lib/provider'

type GearFormState = {
  name: string
  description: string
  brand: string
  category: GearCategory | ''
  pricePerDay: string
  quantityTotal: string
  images: string
}

const initialFormState: GearFormState = {
  name: '',
  description: '',
  brand: '',
  category: '',
  pricePerDay: '',
  quantityTotal: '',
  images: '',
}

export default function ProviderGearPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[320px] items-center justify-center rounded-[1.5rem] border border-border bg-card p-8 text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading listing...
        </div>
      }
    >
      <ProviderGearContent />
    </Suspense>
  )
}

import { useDynamicTitle } from '@/components/shared/dynamic-header'

function ProviderGearContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit')?.trim() ?? ''

  const [form, setForm] = useState<GearFormState>(initialFormState)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingEdit, setIsLoadingEdit] = useState(Boolean(editId))
  const [backendError, setBackendError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const pageTitle = useMemo(() => (editingId ? 'Edit gear listing' : 'Add a new gear listing'), [editingId])

  useDynamicTitle(pageTitle)

  const isGearCategory = (value: string): value is GearCategory => GEAR_CATEGORIES.includes(value as GearCategory)

  useEffect(() => {
    const loadEditItem = async () => {
      if (!editId) {
        setEditingId(null)
        setForm(initialFormState)
        setFieldErrors({})
        setBackendError(null)
        setIsLoadingEdit(false)
        return
      }

      setIsLoadingEdit(true)
      setBackendError(null)
      setFieldErrors({})

      try {
        const inventory = await getProviderInventory()
        const targetItem = inventory.find((item) => item.id === editId)

        if (!targetItem) {
          setBackendError('The gear listing you want to edit was not found.')
          setEditingId(null)
          setForm(initialFormState)
          return
        }

        setEditingId(targetItem.id)
        setForm({
          name: targetItem.name,
          description: targetItem.description,
          brand: targetItem.brand,
          category: targetItem.category,
          pricePerDay: String(targetItem.pricePerDay),
          quantityTotal: String(targetItem.quantityTotal),
          images: targetItem.images.join('\n'),
        })
      } catch (loadError) {
        setBackendError(loadError instanceof Error ? loadError.message : 'Unable to load this listing.')
      } finally {
        setIsLoadingEdit(false)
      }
    }

    void loadEditItem()
  }, [editId])

  class ValidationError extends Error {
    field?: string
    constructor(message: string, field?: string) {
      super(message)
      this.field = field
    }
  }

  const toPayload = (state: GearFormState): ProviderGearInput => {
    if (!isGearCategory(state.category)) {
      throw new ValidationError('Category is required.', 'category')
    }

    const payload = {
      name: state.name.trim(),
      description: state.description.trim(),
      brand: state.brand.trim(),
      category: state.category,
      pricePerDay: parseFloat(state.pricePerDay.trim()),
      quantityTotal: parseInt(state.quantityTotal.trim(), 10),
      images: state.images
        .split(/[\,\n]+/)
        .map((value) => value.trim().replace(/,+$/g, ''))
        .filter(Boolean),
    }

    if (!payload.name) {
      throw new ValidationError('Name is required.', 'name')
    }

    if (!payload.description) {
      throw new ValidationError('Description is required.', 'description')
    }

    if (!payload.brand) {
      throw new ValidationError('Brand is required.', 'brand')
    }

    if (!payload.category) {
      throw new ValidationError('Category is required.', 'category')
    }

    if (Number.isNaN(payload.pricePerDay) || payload.pricePerDay <= 0) {
      throw new ValidationError('Price per day must be a positive number.', 'pricePerDay')
    }

    if (Number.isNaN(payload.quantityTotal) || payload.quantityTotal < 0) {
      throw new ValidationError('Quantity total cannot be negative.', 'quantityTotal')
    }

    if (payload.images.length === 0) {
      throw new ValidationError('Add at least one image URL.', 'images')
    }

    const invalidImage = payload.images.find((value) => value.length < 6 || !/^https?:\/\//i.test(value))
    if (invalidImage) {
      throw new ValidationError('One or more image URLs look invalid. Ensure each URL starts with http:// or https:// and is on its own line (or comma-separated).', 'images')
    }

    return payload
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsSubmitting(true)
    setBackendError(null)
    setFieldErrors({})

    try {
      const payload = toPayload(form)
      console.debug('provider gear payload', payload)

      if (editingId) {
        await updateProviderGear(editingId, payload)
        toast.success('Gear listing updated.')
      } else {
        await createProviderGear(payload)
        toast.success('Gear listing created.')
      }

      router.push('/dashboard/provider/gear/listings')
    } catch (submissionError) {
      const errMessage = submissionError instanceof Error ? submissionError.message : 'Unable to save listing.'
      toast.error('Failed to save gear listing', { description: errMessage })

      if (submissionError instanceof ValidationError && submissionError.field) {
        setFieldErrors({ [submissionError.field]: submissionError.message })
      } else if (submissionError instanceof Error) {
        const errorWithPayload = submissionError as Error & { payload?: unknown }
        const payload = errorWithPayload.payload as {
          data?: { errors?: unknown } | unknown
          errors?: unknown
        } | undefined
        const errorsObj = (payload?.data as { errors?: unknown } | undefined)?.errors ?? payload?.errors ?? payload?.data

        if (errorsObj && typeof errorsObj === 'object') {
          if (!Array.isArray(errorsObj)) {
            const fieldMap: Record<string, string> = {}
            for (const [key, value] of Object.entries(errorsObj)) {
              fieldMap[key] = typeof value === 'string' ? value : JSON.stringify(value)
            }
            setFieldErrors(fieldMap)
            return
          }

          const fieldMap: Record<string, string> = {}
          for (const item of errorsObj) {
            if (item && typeof item === 'object') {
              const key = item.field ?? item.path ?? item.name
              const message = item.message ?? item.msg ?? String(item)
              if (key) {
                fieldMap[key] = message
              }
            }
          }

          if (Object.keys(fieldMap).length > 0) {
            setFieldErrors(fieldMap)
            return
          }
        }

        const message = submissionError.message || ''
        const lower = message.toLowerCase()
        const heuristics: Array<[RegExp, string]> = [
          [/image|url|photo|img/, 'images'],
          [/price|per day|pricePerDay|amount/, 'pricePerDay'],
          [/quantity|qty|available/, 'quantityTotal'],
          [/name\b/, 'name'],
          [/brand\b/, 'brand'],
          [/category\b/, 'category'],
          [/description\b/, 'description'],
        ]

        for (const [regex, field] of heuristics) {
          if (regex.test(lower)) {
            setFieldErrors({ [field]: message })
            return
          }
        }

        setBackendError(submissionError.message)
      } else {
        setBackendError('Unable to save listing.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoadingEdit) {
    return (
      <div className="flex min-h-[320px] items-center justify-center rounded-[1.5rem] border border-border bg-card p-8 text-sm text-foreground/70">
        <LoaderCircle className="mr-2 size-4 animate-spin" />
        Loading listing...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Inventory editor</p>
            <h1 className="mt-2 text-2xl font-semibold text-foreground">{pageTitle}</h1>
            <p className="mt-2 text-sm text-foreground/65">
              Save a new listing here, then you&apos;ll be sent to your listings page to confirm it appears.
            </p>
          </div>
          <Button asChild variant="outline" className="h-10 rounded-full px-4 text-sm font-semibold">
            <Link href="/dashboard/provider/gear/listings">My listings</Link>
          </Button>
        </div>

        <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
          <InputField label="Name" value={form.name} onChange={(value) => setForm((current) => ({ ...current, name: value }))} required error={fieldErrors.name} />
          <TextAreaField label="Description" value={form.description} onChange={(value) => setForm((current) => ({ ...current, description: value }))} required error={fieldErrors.description} />
          <InputField label="Brand" value={form.brand} onChange={(value) => setForm((current) => ({ ...current, brand: value }))} required error={fieldErrors.brand} />
          <SelectField
            label="Category"
            value={form.category}
            onChange={(value) => setForm((current) => ({ ...current, category: value as GearCategory | '' }))}
            required
            error={fieldErrors.category}
            options={GEAR_CATEGORIES}
          />
          <InputField label="Price per day" value={form.pricePerDay} onChange={(value) => setForm((current) => ({ ...current, pricePerDay: value }))} inputMode="decimal" required error={fieldErrors.pricePerDay} />
          <InputField label="Quantity total" value={form.quantityTotal} onChange={(value) => setForm((current) => ({ ...current, quantityTotal: value }))} inputMode="numeric" required error={fieldErrors.quantityTotal} />
          <TextAreaField label="Image URLs (one per line)" value={form.images} onChange={(value) => setForm((current) => ({ ...current, images: value }))} rows={4} required error={fieldErrors.images} />

          {Object.keys(fieldErrors).length > 0 ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <p className="font-semibold">Please fix the following fields:</p>
              <ul className="mt-2 list-inside list-disc">
                {Object.entries(fieldErrors).map(([key, message]) => (
                  <li key={key}>
                    <span className="uppercase tracking-wide text-foreground/70">{key}:</span> {message}
                  </li>
                ))}
              </ul>
            </div>
          ) : backendError ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">{backendError}</div>
          ) : null}

          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" className="h-10 rounded-full px-4 text-sm font-semibold" disabled={isSubmitting}>
              {isSubmitting ? <LoaderCircle className="mr-2 size-4 animate-spin" /> : editingId ? <PencilLine className="mr-2 size-4" /> : <Plus className="mr-2 size-4" />}
              {editingId ? 'Update listing' : 'Create listing'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

function InputField({
  label,
  value,
  onChange,
  required,
  inputMode,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode']
  error?: string | undefined
}) {
  return (
    <label className="space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        inputMode={inputMode}
        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-primary/20"
      />
      {error ? <p className="mt-1 text-sm text-destructive">{error}</p> : null}
    </label>
  )
}

function SelectField({
  label,
  value,
  onChange,
  required,
  options,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  options: readonly string[]
  error?: string | undefined
}) {
  return (
    <label className="space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-primary/20"
      >
        <option value="">Select a category</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? <p className="mt-1 text-sm text-destructive">{error}</p> : null}
    </label>
  )
}

function TextAreaField({
  label,
  value,
  onChange,
  required,
  rows = 3,
  error,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  required?: boolean
  rows?: number
  error?: string | undefined
}) {
  return (
    <label className="space-y-1.5">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        rows={rows}
        className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-primary/20"
      />
      {error ? <p className="mt-1 text-sm text-destructive">{error}</p> : null}
    </label>
  )
}
