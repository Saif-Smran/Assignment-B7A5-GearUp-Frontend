'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LoaderCircle } from 'lucide-react'
import { useDynamicTitle } from '@/components/shared/dynamic-header'

export default function CustomerCartSubroutePage() {
  useDynamicTitle('Shopping Cart')
  const router = useRouter()

  useEffect(() => {
    router.replace('/dashboard?tab=cart')
  }, [router])

  return (
    <div className="flex min-h-[50vh] items-center justify-center text-sm text-foreground/70">
      <LoaderCircle className="mr-2 size-4 animate-spin text-primary" />
      Opening Cart...
    </div>
  )
}
