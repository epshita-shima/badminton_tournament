import { API_BASE_URL } from '../services/api.js'

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

export function resolveMediaUrl(url) {
  if (!url) {
    return ''
  }

  if (/^https?:\/\//i.test(url)) {
    return url
  }

  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`
}
