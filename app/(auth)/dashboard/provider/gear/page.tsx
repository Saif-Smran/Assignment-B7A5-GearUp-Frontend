'use client'

import { useEffect, useMemo, useState } from 'react'
import { LoaderCircle, PencilLine, Plus, RotateCw, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { GEAR_CATEGORIES, formatPrice, type GearCategory } from '@/lib/gear'
import { createProviderGear, deleteProviderGear, getProviderInventory, updateProviderGear, type ProviderGearInput } from '@/lib/provider'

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
  const [items, setItems] = useState<Awaited<ReturnType<typeof getProviderInventory>>>([])
  const [form, setForm] = useState<GearFormState>(initialFormState)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [backendError, setBackendError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const pageTitle = useMemo(() => (editingId ? 'Edit gear listing' : 'Add a new gear listing'), [editingId])

  const isGearCategory = (value: string): value is GearCategory => GEAR_CATEGORIES.includes(value as GearCategory)

  const loadItems = async () => {
    setIsLoading(true)
    setBackendError(null)
    setFieldErrors({})

    try {
      const inventory = await getProviderInventory()
      setItems(inventory)
    } catch (loadError) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const status = (loadError as any)?.status
      if (status === 404) {
        // provider routes missing — treat as empty inventory
        setItems([])
      } else {
        setBackendError(loadError instanceof Error ? loadError.message : 'Unable to load your inventory.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadItems()
  }, [])

  const hydrateForEdit = (id: string) => {
    const targetItem = items.find((item) => item.id === id)

    if (!targetItem) {
      return
    }

    setEditingId(id)
    setForm({
      name: targetItem.name,
      description: targetItem.description,
      brand: targetItem.brand,
      category: targetItem.category,
      pricePerDay: String(targetItem.pricePerDay),
      quantityTotal: String(targetItem.quantityTotal),
      images: targetItem.images.join('\n'),
    })
    setFieldErrors({})
    setBackendError(null)
  }

  const resetEditor = () => {
    setEditingId(null)
    setForm(initialFormState)
    setFieldErrors({})
    setBackendError(null)
  }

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
      // parse numbers more robustly (allow "280.00" etc.)
      pricePerDay: parseFloat(String(state.pricePerDay).trim()),
      quantityTotal: parseInt(String(state.quantityTotal).trim(), 10),
      // allow users to paste either newline- or comma-separated URLs; strip stray commas/spaces
      images: state.images
        .split(/[,\n]+/)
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

    // Basic client-side URL sanity check to avoid common mistakes (trailing commas, short strings)
    const invalidImage = payload.images.find((u) => u.length < 6 || !/^https?:\/\//i.test(u))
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

      await loadItems()
      resetEditor()
    } catch (submissionError) {
      // prefer validation field errors
      if (submissionError instanceof ValidationError && submissionError.field) {
        setFieldErrors({ [submissionError.field]: submissionError.message })
      } else if (submissionError instanceof Error) {
        const payload = submissionError as Error & { payload?: unknown }
        // try to map backend field errors if present in several common shapes
        if (payload) {
          // shape: { data: { errors: { field: message } } }
          const errorsObj = (payload.payload as { data?: { errors?: unknown }; errors?: unknown } | undefined)?.data?.errors ?? (payload.payload as { errors?: unknown } | undefined)?.errors ?? (payload.payload as { data?: unknown } | undefined)?.data
          if (errorsObj && typeof errorsObj === 'object') {
            // normalize object-of-messages
            if (!Array.isArray(errorsObj)) {
              const fieldMap: Record<string, string> = {}
              for (const [k, v] of Object.entries(errorsObj)) {
                fieldMap[k] = typeof v === 'string' ? v : JSON.stringify(v)
              }
              setFieldErrors(fieldMap)
              return
            }

            // shape: [{ field: 'pricePerDay', message: '...' }]
            if (Array.isArray(errorsObj)) {
              const fieldMap: Record<string, string> = {}
              for (const item of errorsObj) {
                if (item && typeof item === 'object') {
                  const k = item.field ?? item.path ?? item.name
                  const m = item.message ?? item.msg ?? String(item)
                  if (k) fieldMap[k] = m
                }
              }
              if (Object.keys(fieldMap).length > 0) {
                setFieldErrors(fieldMap)
                return
              }
            }
          }
        }

        // heuristic: if backend returned a generic validation message, try to guess the field
        const msg = submissionError.message || ''
        const lower = msg.toLowerCase()
        const heuristics: Array<[RegExp, string]> = [
          [/image|url|photo|img/, 'images'],
          [/price|per day|pricePerDay|amount/, 'pricePerDay'],
          [/quantity|qty|available/, 'quantityTotal'],
          [/name\b/, 'name'],
          [/brand\b/, 'brand'],
          [/category\b/, 'category'],
          [/description\b/, 'description'],
        ]

        for (const [re, field] of heuristics) {
          if (re.test(lower)) {
            setFieldErrors({ [field]: msg })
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

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this gear listing?')
    if (!confirmed) {
      return
    }

    setBackendError(null)
    setFieldErrors({})

    try {
      await deleteProviderGear(id)
      toast.success('Gear listing deleted.')
      await loadItems()
      if (editingId === id) {
        resetEditor()
      }
    } catch (deleteError) {
      setBackendError(deleteError instanceof Error ? deleteError.message : 'Unable to delete listing.')
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
      <section className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Inventory editor</p>
        <h1 className="mt-2 text-2xl font-semibold text-foreground">{pageTitle}</h1>

        <form className="mt-5 space-y-3" onSubmit={handleSubmit}>
          <InputField
            label="Name"
            value={form.name}
            onChange={(value) => setForm((current) => ({ ...current, name: value }))}
            required
            error={fieldErrors.name}
          />
          <TextAreaField
            label="Description"
            value={form.description}
            onChange={(value) => setForm((current) => ({ ...current, description: value }))}
            required
            error={fieldErrors.description}
          />
          <InputField
            label="Brand"
            value={form.brand}
            onChange={(value) => setForm((current) => ({ ...current, brand: value }))}
            required
            error={fieldErrors.brand}
          />
          <SelectField
            label="Category"
            value={form.category}
            onChange={(value) => setForm((current) => ({ ...current, category: value as GearCategory | '' }))}
            required
            error={fieldErrors.category}
            options={GEAR_CATEGORIES}
          />
          <InputField
            label="Price per day"
            value={form.pricePerDay}
            onChange={(value) => setForm((current) => ({ ...current, pricePerDay: value }))}
            inputMode="decimal"
            required
            error={fieldErrors.pricePerDay}
          />
          <InputField
            label="Quantity total"
            value={form.quantityTotal}
            onChange={(value) => setForm((current) => ({ ...current, quantityTotal: value }))}
            inputMode="numeric"
            required
            error={fieldErrors.quantityTotal}
          />
          <TextAreaField
            label="Image URLs (one per line)"
            value={form.images}
            onChange={(value) => setForm((current) => ({ ...current, images: value }))}
            rows={4}
            required
            error={fieldErrors.images}
          />

          {Object.keys(fieldErrors).length > 0 ? (
            <div className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              <p className="font-semibold">Please fix the following fields:</p>
              <ul className="mt-2 list-inside list-disc">
                {Object.entries(fieldErrors).map(([key, msg]) => (
                  <li key={key}>
                    <span className="uppercase tracking-wide text-foreground/70">{key}:</span> {msg}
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
            {editingId ? (
              <Button type="button" variant="outline" className="h-10 rounded-full px-4 text-sm font-semibold" onClick={resetEditor}>
                Cancel edit
              </Button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="rounded-[1.5rem] border border-border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Current inventory</p>
            <h2 className="mt-2 text-2xl font-semibold text-foreground">My gear listings</h2>
          </div>
          <Button type="button" variant="outline" className="h-10 rounded-full px-4 text-sm font-semibold" onClick={() => void loadItems()}>
            <RotateCw className="mr-2 size-4" />
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="mt-8 flex min-h-50 items-center justify-center text-sm text-foreground/70">
            <LoaderCircle className="mr-2 size-4 animate-spin" />
            Loading inventory...
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-border bg-background p-6 text-sm text-foreground/70">No gear listed yet.</div>
        ) : (
          <div className="mt-6 space-y-3">
            {items.map((item) => (
              <article key={item.id} className="rounded-2xl border border-border bg-background p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">{item.category}</p>
                    <h3 className="mt-1 text-lg font-semibold text-foreground">{item.name}</h3>
                    <p className="text-sm text-foreground/65">{item.brand}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs uppercase tracking-[0.2em] text-foreground/55">Per day</p>
                    <p className="text-lg font-bold text-foreground">৳{formatPrice(item.pricePerDay)}</p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-sm text-foreground/70">{item.description}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-foreground/65">
                  <span className="rounded-full bg-muted px-3 py-1">Total: {item.quantityTotal}</span>
                  <span className="rounded-full bg-muted px-3 py-1">Available: {item.quantityAvail}</span>
                  <span className="rounded-full bg-muted px-3 py-1">Images: {item.images.length}</span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <Button type="button" variant="outline" className="h-9 rounded-full px-4 text-sm font-semibold" onClick={() => hydrateForEdit(item.id)}>
                    <PencilLine className="mr-2 size-4" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-9 rounded-full px-4 text-sm font-semibold text-destructive hover:text-destructive"
                    onClick={() => void handleDelete(item.id)}
                  >
                    <Trash2 className="mr-2 size-4" />
                    Delete
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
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
