import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/store/auth.store'

const baseURL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api/v1'

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let isRefreshing = false
let pending: Array<(token: string | null) => void> = []

function flushQueue(token: string | null) {
  pending.forEach((cb) => cb(token))
  pending = []
}

api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (AxiosRequestConfig & { _retry?: boolean }) | undefined
    if (!original || error.response?.status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    const url = original.url ?? ''
    if (url.includes('/auth/login') || url.includes('/auth/refresh')) {
      return Promise.reject(error)
    }

    original._retry = true

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        pending.push((token) => {
          if (!token) return reject(error)
          if (original.headers) original.headers.Authorization = `Bearer ${token}`
          resolve(api(original))
        })
      })
    }

    isRefreshing = true
    try {
      const { data } = await api.post<{ accessToken: string }>('/auth/refresh')
      useAuthStore.getState().setAccessToken(data.accessToken)
      flushQueue(data.accessToken)
      if (original.headers) original.headers.Authorization = `Bearer ${data.accessToken}`
      return api(original)
    } catch (e) {
      flushQueue(null)
      useAuthStore.getState().reset()
      return Promise.reject(e)
    } finally {
      isRefreshing = false
    }
  },
)
