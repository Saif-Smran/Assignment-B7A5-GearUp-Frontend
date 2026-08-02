'use client'

import ProviderSidebarClient from '@/components/shared/provider-sidebar'
import type { ReactNode } from 'react'


export default function ProviderDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background py-8">
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 lg:grid-cols-[260px_minmax(0,1fr)]">
        <ProviderSidebarClient />

        <section>{children}</section>
      </div>
    </div>
  )
}
