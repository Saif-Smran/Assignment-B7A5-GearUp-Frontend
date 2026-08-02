import type { ReactNode } from 'react'
import AdminSidebarClient from '@/components/shared/admin-sidebar'

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background py-8">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <AdminSidebarClient />

        <section>{children}</section>
      </div>
    </div>
  )
}