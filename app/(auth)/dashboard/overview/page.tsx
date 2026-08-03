'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'

export default function CustomerOverviewSubroutePage() {
  const router = useRouter()

  useEffect(() => {
    router.replace('/dashboard?tab=overview')
  }, [router])

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-foreground/70">
      <LoaderCircle className="mr-2 size-4 animate-spin text-primary" />
      Opening Overview...
    </div>
  )
}
