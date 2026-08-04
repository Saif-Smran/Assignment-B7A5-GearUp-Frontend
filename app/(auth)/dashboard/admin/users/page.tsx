'use client'

import { useEffect, useMemo, useState } from 'react'
import { LoaderCircle, RefreshCw, Users } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getAdminUsers, updateAdminUserStatus, USER_STATUSES, type AdminUser, type UserStatus } from '@/lib/admin'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function AdminUsersPage() {
  useDynamicTitle('User Management')
  const [users, setUsers] = useState<AdminUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusDraftByUser, setStatusDraftByUser] = useState<Record<string, UserStatus>>({})
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)

  const loadUsers = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const fetchedUsers = await getAdminUsers()
      setUsers(fetchedUsers)
      setStatusDraftByUser(
        fetchedUsers.reduce(
          (acc, user) => {
            acc[user.id] = user.status
            return acc
          },
          {} as Record<string, UserStatus>,
        ),
      )
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load users.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void loadUsers()
  }, [])

  const roleCounts = useMemo(
    () =>
      users.reduce(
        (acc, user) => {
          const role = user.role.toUpperCase()
          acc[role] = (acc[role] ?? 0) + 1
          return acc
        },
        { ADMIN: 0, PROVIDER: 0, CUSTOMER: 0 } as Record<string, number>,
      ),
    [users],
  )

  const handleStatusUpdate = async (user: AdminUser) => {
    const nextStatus = statusDraftByUser[user.id]

    setUpdatingUserId(user.id)
    setError(null)

    try {
      const updatedUser = await updateAdminUserStatus(user.id, nextStatus)
      setUsers((prev) => prev.map((item) => (item.id === user.id ? { ...item, status: updatedUser.status } : item)))
      setStatusDraftByUser((prev) => ({ ...prev, [user.id]: updatedUser.status }))
      toast.success(`Updated status for ${user.name}.`)
    } catch (updateError) {
      const errorMessage = updateError instanceof Error ? updateError.message : 'Unable to update user status.'
      setError(errorMessage)
      toast.error('Failed to update user status', {
        description: errorMessage,
      })
    } finally {
      setUpdatingUserId(null)
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[1.75rem] border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Admin users</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">User registry</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-foreground/65">Inspect every account returned by the admin users endpoint, including role, status, and contact details.</p>
          </div>

          <Button type="button" variant="outline" className="h-11 rounded-full px-5 text-sm font-semibold" onClick={() => void loadUsers()}>
            <RefreshCw className="mr-2 size-4" />
            Refresh
          </Button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-foreground/65">
          <span className="rounded-full bg-muted px-3 py-1">Total {users.length}</span>
          <span className="rounded-full bg-muted px-3 py-1">Admins {roleCounts.ADMIN}</span>
          <span className="rounded-full bg-muted px-3 py-1">Providers {roleCounts.PROVIDER}</span>
          <span className="rounded-full bg-muted px-3 py-1">Customers {roleCounts.CUSTOMER}</span>
        </div>
      </section>

      {error ? <div className="rounded-[1.5rem] border border-destructive/25 bg-destructive/10 p-4 text-sm font-medium text-destructive">{error}</div> : null}

      {isLoading ? (
        <div className="flex min-h-60 items-center justify-center rounded-[1.5rem] border border-border bg-card text-sm text-foreground/70">
          <LoaderCircle className="mr-2 size-4 animate-spin" />
          Loading users...
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-border bg-card p-10 text-center">
          <Users className="mx-auto size-10 text-primary" />
          <h2 className="mt-4 text-2xl font-semibold text-foreground">No users found</h2>
          <p className="mt-2 text-sm text-foreground/60">When the backend returns accounts, they will appear in this registry.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-sm">
          <div className="grid gap-px bg-border md:grid-cols-[1.25fr_0.8fr_0.65fr_1.3fr_0.8fr]">
            <HeaderCell>Name</HeaderCell>
            <HeaderCell>Email</HeaderCell>
            <HeaderCell>Role</HeaderCell>
            <HeaderCell>Status</HeaderCell>
            <HeaderCell>Created</HeaderCell>
          </div>

          <div className="divide-y divide-border">
            {users.map((user) => (
              <div key={user.id} className="grid gap-4 px-4 py-4 md:grid-cols-[1.25fr_0.8fr_0.65fr_1.3fr_0.8fr] md:items-center">
                <div>
                  <p className="font-semibold text-foreground">{user.name}</p>
                  <p className="text-sm text-foreground/60">{user.phone || 'No phone'}</p>
                </div>
                <p className="break-all text-sm text-foreground/70">{user.email}</p>
                <Badge tone={user.role === 'ADMIN' ? 'bg-violet-100 text-violet-900' : user.role === 'PROVIDER' ? 'bg-blue-100 text-blue-900' : 'bg-slate-200 text-slate-800'} label={user.role} />
                <div className="space-y-2">
                  <Badge tone={user.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'} label={user.status} />
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={statusDraftByUser[user.id] ?? ''}
                      onChange={(event) =>
                        setStatusDraftByUser((prev) => ({
                          ...prev,
                          [user.id]: event.target.value as UserStatus,
                        }))
                      }
                      className="h-9 rounded-full border border-border bg-background px-3 text-xs font-semibold tracking-[0.08em] text-foreground outline-none focus:border-primary"
                    >
                      {USER_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-9 rounded-full px-4 text-xs font-semibold"
                      disabled={updatingUserId === user.id || statusDraftByUser[user.id] === user.status}
                      onClick={() => void handleStatusUpdate(user)}
                    >
                      {updatingUserId === user.id ? <LoaderCircle className="mr-2 size-3.5 animate-spin" /> : null}
                      Save
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-foreground/60">{new Date(user.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function HeaderCell({ children }: { children: string }) {
  return <div className="bg-background px-4 py-3 text-xs font-semibold uppercase tracking-[0.24em] text-foreground/55">{children}</div>
}

function Badge({ label, tone }: { label: string; tone: string }) {
  return <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{label}</span>
}