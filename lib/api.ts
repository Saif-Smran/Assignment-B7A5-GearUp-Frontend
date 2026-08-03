const DEFAULT_BACKEND_URL = 'https://b7-a4.vercel.app'

export function getBackendBaseUrl() {
  return (process.env.NEXT_PUBLIC_BACKEND_URL ?? process.env.BACKEND_URL ?? DEFAULT_BACKEND_URL).replace(/\/$/, '')
}

export function buildBackendUrl(path: string, query?: Record<string, string | number | boolean | undefined | null>) {
  const url = new URL(path, getBackendBaseUrl())

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === '') {
        continue
      }

      url.searchParams.set(key, String(value))
    }
  }

  return url
}