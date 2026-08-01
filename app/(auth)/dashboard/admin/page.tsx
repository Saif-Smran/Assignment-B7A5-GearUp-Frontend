export default function AdminDashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="rounded-[1.75rem] border border-border bg-card p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Admin dashboard</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Admin workspace</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground/65">
          Admin users are redirected here from the dashboard layout. Add analytics, moderation, or catalog administration as the backend surface grows.
        </p>
      </div>
    </div>
  )
}