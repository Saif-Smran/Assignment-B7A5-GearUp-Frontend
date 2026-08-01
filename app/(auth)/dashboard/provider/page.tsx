export default function ProviderDashboardPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="rounded-[1.75rem] border border-border bg-card p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">Provider dashboard</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground">Provider workspace</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-foreground/65">
          Provider users are redirected here from the dashboard layout. Expand this route with inventory management or order fulfillment tools when the backend exposes them.
        </p>
      </div>
    </div>
  )
}