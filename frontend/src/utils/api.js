const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '')
const configuredWebSocketBaseUrl = (import.meta.env.VITE_WEBSOCKET_BASE_URL || '').trim().replace(/\/+$/, '')

const normalizePath = (path) => path.startsWith('/') ? path : `/${path}`

export const apiBaseUrl = configuredApiBaseUrl

export function apiUrl(path) {
  if (/^https?:\/\//i.test(path)) {
    return path
  }

  const normalizedPath = normalizePath(path)
  return configuredApiBaseUrl ? `${configuredApiBaseUrl}${normalizedPath}` : normalizedPath
}

export function websocketUrl(path = '/ws') {
  const normalizedPath = normalizePath(path)
  const apiWebSocketBaseUrl = configuredApiBaseUrl
    .replace(/^http:/i, 'ws:')
    .replace(/^https:/i, 'wss:')

  if (configuredWebSocketBaseUrl) {
    return `${configuredWebSocketBaseUrl}${normalizedPath}`
  }

  if (apiWebSocketBaseUrl) {
    return `${apiWebSocketBaseUrl}${normalizedPath}`
  }

  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${protocol}//${window.location.host}${normalizedPath}`
}
