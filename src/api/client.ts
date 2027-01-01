import axios, { AxiosError } from 'axios'

/** localStorage key that holds the bearer token. */
export const TOKEN_STORAGE_KEY = 'gatherly.token'

/** Fired when the API rejects the stored token, so the app can sign the user out. */
export const UNAUTHORIZED_EVENT = 'gatherly:unauthorized'

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? 'https://route-posts.routemisr.com'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status
    const hasToken = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
    if ((status === 401 || status === 403) && hasToken) {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
    }
    return Promise.reject(error)
  },
)

interface ApiErrorBody {
  success?: boolean
  message?: string
  errors?: string
}

/** Turns any thrown value into a sentence that can be shown in the UI. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError(error)) {
    const body = error.response?.data as ApiErrorBody | undefined
    const raw = body?.errors || body?.message
    if (raw && typeof raw === 'string') {
      // The API returns `"email" must be a valid email,"name" is not allowed to be empty`.
      return raw
        .split(/,(?=")/)
        .map((part) => part.trim().replace(/^"|"$/g, ''))
        .join(' ')
        .replace(/"([^"]+)"/g, '$1')
        .trim()
    }
    if (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED') {
      return 'Could not reach the API. Check your internet connection and try again.'
    }
    return error.message || fallback
  }
  if (error instanceof Error && error.message) {
    return error.message
  }
  return fallback
}
