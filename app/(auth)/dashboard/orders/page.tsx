'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function CustomerOrdersSubroutePage() {
  useDynamicTitle('My Orders')
  const router = useRouter()

  useEffect(() => {
    router.replace('/dashboard?tab=orders')
  }, [router])

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-foreground/70">
      <LoaderCircle className="mr-2 size-4 animate-spin text-primary" />
      Opening My Ordered Products...
    </div>
  )
}
