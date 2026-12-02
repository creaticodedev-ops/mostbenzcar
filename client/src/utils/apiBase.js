/**
 * Axios base URL must be the API origin only — never include `/api`.
 * Paths in the app already start with `/api/...`.
 */
export const normalizeApiBaseUrl = (raw) => {
  let base = String(raw ?? '').trim()
  if (!base) return ''
  base = base.replace(/\/+$/, '')
  if (base.endsWith('/api')) {
    base = base.slice(0, -4).replace(/\/+$/, '')
  }
  return base
}

const viteEnv = () => (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {})

/** Public hostnames that should call the API on the same origin. Set VITE_PUBLIC_HOSTS. */
export const PUBLIC_SITE_HOSTS = new Set(
  String(viteEnv().VITE_PUBLIC_HOSTS || '')
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean),
)

/**
 * Dev: empty base + Vite `/api` proxy to the local MOST BENZ CAR API.
 * Production: set VITE_BASE_URL to this project's API, or VITE_PUBLIC_HOSTS
 * so the browser stays on the same origin. Never default to another agency.
 */
export const resolveApiBaseUrl = ({
  hostname = typeof window !== 'undefined' ? window.location?.hostname : '',
  origin = typeof window !== 'undefined' ? window.location?.origin : '',
  envUrl = viteEnv().VITE_BASE_URL,
  isDev = Boolean(viteEnv().DEV),
} = {}) => {
  if (hostname && PUBLIC_SITE_HOSTS.has(hostname) && origin) {
    return String(origin).replace(/\/+$/, '')
  }
  if (isDev && !envUrl) return ''
  if (envUrl) return normalizeApiBaseUrl(envUrl)
  if (origin) return String(origin).replace(/\/+$/, '')
  return 'http://localhost:3000'
}
