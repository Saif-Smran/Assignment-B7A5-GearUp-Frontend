"use client"

import { Suspense, useEffect, useState } from 'react'
import { Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import AuthShell from '../_components/auth-shell'
import { Button } from '@/components/ui/button'
import { loginUser, readAuthSession, writeAuthSession } from '@/lib/auth'
import { toast } from 'sonner'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

type LoginForm = {
  email: string
  password: string
}

function LoginFormContent() {
  useDynamicTitle('Log In')
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextParam = searchParams.get('next')

  const redirectTarget = nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : '/me'

  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [form, setForm] = useState<LoginForm>({
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (readAuthSession()) {
      router.replace(redirectTarget)
      return
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsCheckingSession(false)
  }, [router, redirectTarget])

  if (isCheckingSession) {
    return null
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setStatus(null)
    setIsSubmitting(true)

    try {
      const session = await loginUser(form)
      writeAuthSession(session)
      toast.success('Login completed', {
        description: `Welcome back, ${session.user.name}.`,
      })
      setStatus(`Welcome back, ${session.user.name}. Redirecting to your profile...`)
      router.push(redirectTarget)
    } catch (submissionError) {
      const errorMessage = submissionError instanceof Error ? submissionError.message : 'Unable to log in right now.'
      setError(errorMessage)
      toast.error('Login failed', {
        description: errorMessage,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Authentication"
      title="Log in to your GearUp account"
      description="Use your registered email to access your current rental profile, saved contact details, and token-backed session state."
      footerHref="/register"
      footerLabel="Need an account? Register instead"
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 sm:col-span-2">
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

          <label className="space-y-2 sm:col-span-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Password</span>
            <div className="flex items-center gap-3 rounded-2xl border border-input bg-background px-4 py-3 transition-all focus-within:border-foreground focus-within:ring-2 focus-within:ring-primary/20">
              <LockKeyhole className="size-4 text-foreground/45" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={form.password}
                onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                className="w-full bg-transparent text-sm outline-none placeholder:text-foreground/35"
                placeholder="Your password"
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
            Sign in
          </Button>
          <Button asChild variant="outline" className="h-11 px-6 text-sm font-semibold">
            <a href="/register">Create account</a>
          </Button>
        </div>
      </form>
    </AuthShell>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading login form...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  )
}