"use client"

import { useEffect, useState } from 'react'
import { Eye, EyeOff, LoaderCircle, Mail, MapPin, Shield, UserRound } from 'lucide-react'
import AuthShell from '../_components/auth-shell'
import { Button } from '@/components/ui/button'
import { readAuthSession, registerUser } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

type RegisterForm = {
  name: string
  email: string
  password: string
  phone: string
  role: string
}

export default function RegisterPage() {
  const router = useRouter()
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [form, setForm] = useState<RegisterForm>({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'CUSTOMER',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (readAuthSession()) {
      router.replace('/me')
      return
    }

    const idleFrame = window.setTimeout(() => setIsCheckingSession(false), 0)

    return () => window.clearTimeout(idleFrame)
  }, [router])

  if (isCheckingSession) {
    return null
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setStatus(null)
    setIsSubmitting(true)

    try {
      const user = await registerUser({
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone || undefined,
        role: form.role,
      })
      toast.success('Registration completed', {
        description: `Account created for ${user.name}.`,
      })
      setStatus(`Account created for ${user.name}. Redirecting to login...`)
      router.push('/login')
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : 'Unable to register right now.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Create account"
      title="Register a new GearUp profile"
      description="Create a customer or provider account, capture the contact details Prisma expects, and start a token-backed session immediately after signup."
      footerHref="/login"
      footerLabel="Already have an account? Log in"
      asideTitle="What gets collected"
      asideItems={[
        'The form sends name, email, password, phone, and role to POST /api/auth/register.',
        'Role is required because the User model does not define a default role.',
        'A successful response is stored in local session state so the navbar updates immediately.',
      ]}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Name</span>
            <div className="flex items-center gap-3 rounded-2xl border border-input bg-background px-4 py-3 transition-all focus-within:border-foreground focus-within:ring-2 focus-within:ring-primary/20">
              <UserRound className="size-4 text-foreground/45" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/35"
                placeholder="Full name"
              />
            </div>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Email</span>
            <div className="flex items-center gap-3 rounded-2xl border border-input bg-background px-4 py-3 transition-all focus-within:border-foreground focus-within:ring-2 focus-within:ring-primary/20">
              <Mail className="size-4 text-foreground/45" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/35"
                placeholder="you@example.com"
              />
            </div>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Password</span>
            <div className="flex items-center gap-3 rounded-2xl border border-input bg-background px-4 py-3 transition-all focus-within:border-foreground focus-within:ring-2 focus-within:ring-primary/20">
              <Shield className="size-4 text-foreground/45" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/35"
                placeholder="Choose a secure password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="text-foreground/55 transition-colors hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Phone</span>
            <div className="flex items-center gap-3 rounded-2xl border border-input bg-background px-4 py-3 transition-all focus-within:border-foreground focus-within:ring-2 focus-within:ring-primary/20">
              <MapPin className="size-4 text-foreground/45" />
              <input
                type="tel"
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/35"
                placeholder="Optional phone number"
              />
            </div>
          </label>

          <label className="space-y-2 md:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Role</span>
            <select
              value={form.role}
              onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
              className="w-full rounded-2xl border border-input bg-background px-4 py-3 text-sm outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-primary/20"
            >
              <option value="CUSTOMER">Customer</option>
              <option value="PROVIDER">Provider</option>
              {/* <option value="ADMIN">Admin</option> */}
            </select>
          </label>
        </div>

        {error ? (
          <div className="animate-auth-shake rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-destructive">
            {error}
          </div>
        ) : null}

        {status ? <p className="text-sm text-secondary">{status}</p> : null}

        <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
          <Button type="submit" className="h-11 px-6 text-sm font-semibold" disabled={isSubmitting}>
            {isSubmitting ? <LoaderCircle className="mr-2 size-4 animate-spin" /> : null}
            Create account
          </Button>
          <Button asChild variant="outline" className="h-11 px-6 text-sm font-semibold">
            <a href="/login">I already have an account</a>
          </Button>
        </div>
      </form>
    </AuthShell>
  )
}