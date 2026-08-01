"use client"

import { useEffect, useMemo, useState } from 'react'
import { LoaderCircle, LogOut, PencilLine, RefreshCw, UserRound } from 'lucide-react'
import AuthShell from '../_components/auth-shell'
import { Button } from '@/components/ui/button'
import {
  clearAuthSession,
  fetchCurrentUser,
  readAuthSession,
  refreshAccessToken,
  type AuthSession,
  type AuthUser,
  updateCurrentUser,
  writeAuthSession,
} from '@/lib/auth'

type ProfileForm = {
  name: string
  email: string
  phone: string
}

export default function MePage() {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [form, setForm] = useState<ProfileForm>({
    name: '',
    email: '',
    phone: '',
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<string | null>(null)

  const profileTitle = useMemo(() => user?.name ?? 'Your profile', [user])

  useEffect(() => {
    const syncFromStorage = () => setSession(readAuthSession())

    syncFromStorage()
    window.addEventListener('storage', syncFromStorage)
    window.addEventListener('gearup-auth-change', syncFromStorage as EventListener)

    return () => {
      window.removeEventListener('storage', syncFromStorage)
      window.removeEventListener('gearup-auth-change', syncFromStorage as EventListener)
    }
  }, [])

  useEffect(() => {
    const loadProfile = async () => {
      if (!session) {
        setUser(null)
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const currentUser = await fetchCurrentUser(session)
        setUser(currentUser)
        setForm({
          name: currentUser.name ?? '',
          email: currentUser.email ?? '',
          phone: currentUser.phone ?? '',
        })
      } catch (profileError) {
        if (session.refreshToken) {
          try {
            const refreshedSession = await refreshAccessToken(session.refreshToken, session.user)
            writeAuthSession(refreshedSession)
            setSession(refreshedSession)
            const currentUser = await fetchCurrentUser(refreshedSession)
            setUser(currentUser)
            setForm({
              name: currentUser.name ?? '',
              email: currentUser.email ?? '',
              phone: currentUser.phone ?? '',
            })
            return
          } catch (refreshError) {
            setError(refreshError instanceof Error ? refreshError.message : 'Unable to refresh your session.')
            clearAuthSession()
            setSession(null)
            setUser(null)
            return
          }
        }

        setError(profileError instanceof Error ? profileError.message : 'Unable to load the profile.')
      } finally {
        setIsLoading(false)
      }
    }

    void loadProfile()
  }, [session])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!session) {
      setError('Sign in first so the app can send your access token.')
      return
    }

    setError(null)
    setStatus(null)
    setIsSaving(true)

    try {
      const updatedUser = await updateCurrentUser(session, {
        name: form.name,
        email: form.email,
        phone: form.phone || undefined,
      })

      setUser(updatedUser)
      setForm({
        name: updatedUser.name ?? '',
        email: updatedUser.email ?? '',
        phone: updatedUser.phone ?? '',
      })
      setStatus('Profile updated successfully.')
    } catch (submissionError) {
      if (session.refreshToken) {
        try {
          const refreshedSession = await refreshAccessToken(session.refreshToken, session.user)
          writeAuthSession(refreshedSession)
          setSession(refreshedSession)
          const updatedUser = await updateCurrentUser(refreshedSession, {
            name: form.name,
            email: form.email,
            phone: form.phone || undefined,
          })
          setUser(updatedUser)
          setForm({
            name: updatedUser.name ?? '',
            email: updatedUser.email ?? '',
            phone: updatedUser.phone ?? '',
          })
          setStatus('Profile updated successfully.')
          return
        } catch (retryError) {
          setError(retryError instanceof Error ? retryError.message : 'Unable to update your profile.')
          return
        }
      }

      setError(submissionError instanceof Error ? submissionError.message : 'Unable to update your profile.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleLogout = () => {
    clearAuthSession()
    setSession(null)
    setUser(null)
    setStatus(null)
    setError(null)
  }

  if (!session) {
    return (
      <AuthShell
        eyebrow="Profile access"
        title="You are not signed in"
        description="Log in to inspect and edit the authenticated user record backed by the GearUp auth APIs."
        footerHref="/login"
        footerLabel="Go to login"
        asideTitle="Why this page matters"
        asideItems={[
          'GET /api/auth/me resolves the current authenticated user.',
          'PUT /api/auth/me updates name, email, and phone for the logged-in account.',
          'A refresh token can recover the session when the access token expires.',
        ]}
      >
        <div className="rounded-3xl border border-border bg-background/80 p-6">
          <p className="text-sm leading-7 text-foreground/70">
            The me page reads your stored auth session, calls the profile endpoint, and keeps the navbar synced with the latest user information.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild className="h-11 px-6 text-sm font-semibold">
              <a href="/login">Sign in</a>
            </Button>
            <Button asChild variant="outline" className="h-11 px-6 text-sm font-semibold">
              <a href="/register">Register</a>
            </Button>
          </div>
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Current user"
      title={profileTitle}
      description="This page loads the authenticated profile, shows the key Prisma fields, and lets you patch the editable fields through PUT /api/auth/me."
      footerHref={undefined}
      footerLabel={undefined}
      asideTitle="Session state"
      asideItems={[
        `Role: ${user?.role ?? 'Unknown'} / Status: ${user?.status ?? 'Unknown'}`,
        'Access tokens are attached to every profile request through the Authorization header.',
        'Refreshing the session preserves your user object and retries the protected request.',
      ]}
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <form onSubmit={handleSubmit} className="space-y-4 rounded-3xl border border-border bg-background/80 p-6">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UserRound className="size-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/60">Profile editor</p>
              <p className="text-sm text-foreground/65">Update the fields allowed by the authenticated user endpoint.</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                className="w-full rounded-2xl border border-input bg-white px-4 py-3 text-sm outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                className="w-full rounded-2xl border border-input bg-white px-4 py-3 text-sm outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-primary/20"
              />
            </label>

            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/65">Phone</span>
              <input
                value={form.phone}
                onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                className="w-full rounded-2xl border border-input bg-white px-4 py-3 text-sm outline-none transition-all focus:border-foreground focus:ring-2 focus:ring-primary/20"
                placeholder="Optional phone number"
              />
            </label>
          </div>

          {error ? (
            <div className="animate-auth-shake rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-destructive">
              {error}
            </div>
          ) : null}

          {status ? <p className="text-sm text-secondary">{status}</p> : null}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Button type="submit" className="h-11 px-6 text-sm font-semibold" disabled={isSaving || isLoading}>
              {isSaving ? <LoaderCircle className="mr-2 size-4 animate-spin" /> : <PencilLine className="mr-2 size-4" />}
              Save profile
            </Button>
            <Button type="button" variant="outline" onClick={handleLogout} className="h-11 px-6 text-sm font-semibold text-destructive hover:text-destructive">
              <LogOut className="mr-2 size-4" />
              Logout
            </Button>
          </div>
        </form>

        <div className="space-y-4 rounded-3xl border border-border bg-[linear-gradient(180deg,_rgba(255,255,255,0.92)_0%,_rgba(234,237,255,0.92)_100%)] p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-foreground/60">Current snapshot</p>
            <p className="mt-2 text-sm leading-7 text-foreground/70">
              {isLoading ? 'Loading the current authenticated user...' : 'The fields below mirror the active session state and the latest API response.'}
            </p>
          </div>

          <dl className="space-y-3 text-sm">
            {/* <div className="rounded-2xl border border-border bg-white px-4 py-3">
              <dt className="text-foreground/55">User ID</dt>
              <dd className="mt-1 font-medium text-foreground">{user?.id ?? 'Unavailable'}</dd>
            </div> */}
            <div className="rounded-2xl border border-border bg-white px-4 py-3">
              <dt className="text-foreground/55">Role</dt>
              <dd className="mt-1 font-medium text-foreground">{user?.role ?? 'Unavailable'}</dd>
            </div>
            <div className="rounded-2xl border border-border bg-white px-4 py-3">
              <dt className="text-foreground/55">Status</dt>
              <dd className="mt-1 font-medium text-foreground">{user?.status ?? 'Unavailable'}</dd>
            </div>
            <div className="rounded-2xl border border-border bg-white px-4 py-3">
              <dt className="text-foreground/55">Access token</dt>
              <dd className="mt-1 font-medium text-foreground">{session.accessToken ? 'Stored locally' : 'Missing'}</dd>
            </div>
          </dl>

          <Button
            type="button"
            variant="secondary"
            className="h-11 w-full px-6 text-sm font-semibold"
            onClick={async () => {
              if (!session?.refreshToken) {
                setError('No refresh token is available for this session.')
                return
              }

              setIsLoading(true)
              setError(null)

              try {
                const refreshedSession = await refreshAccessToken(session.refreshToken, session.user)
                writeAuthSession(refreshedSession)
                setSession(refreshedSession)
                const currentUser = await fetchCurrentUser(refreshedSession)
                setUser(currentUser)
                setForm({
                  name: currentUser.name ?? '',
                  email: currentUser.email ?? '',
                  phone: currentUser.phone ?? '',
                })
                setStatus('Session refreshed and profile reloaded.')
              } catch (refreshError) {
                setError(refreshError instanceof Error ? refreshError.message : 'Unable to refresh the session.')
              } finally {
                setIsLoading(false)
              }
            }}
          >
            <RefreshCw className="mr-2 size-4" />
            Refresh session
          </Button>
        </div>
      </div>
    </AuthShell>
  )
}