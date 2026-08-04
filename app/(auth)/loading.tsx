import { LoadingPageFallback } from '@/components/shared/loading-spinner'

export default function AuthLoading() {
  return <LoadingPageFallback message="Loading user session & dashboard..." />
}
