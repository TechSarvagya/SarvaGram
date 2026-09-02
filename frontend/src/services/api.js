import axios from 'axios'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api'

const getStoredToken = (key) => {
  if (typeof window === 'undefined') return null

  const value = sessionStorage.getItem(key)
  if (value) return value

  const legacyValue = localStorage.getItem(key)
  if (legacyValue) {
    sessionStorage.setItem(key, legacyValue)
    localStorage.removeItem(key)
    return legacyValue
  }

  return null
}

const clearStoredTokens = () => {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem('access_token')
  sessionStorage.removeItem('refresh_token')
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
}

const api = axios.create({
  baseURL: API_BASE_URL,
})

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = getStoredToken('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      if (typeof window !== 'undefined') {
        const refreshToken = getStoredToken('refresh_token')

        if (refreshToken) {
          try {
            const response = await axios.post(`${API_BASE_URL}/auth/refresh/`, {
              refresh: refreshToken,
            })
            sessionStorage.setItem('access_token', response.data.access)
            originalRequest.headers.Authorization = `Bearer ${response.data.access}`
            return api(originalRequest)
          } catch (err) {
            clearStoredTokens()
            window.location.href = '/login'
          }
        }
      }
    }

    return Promise.reject(error)
  }
)

export default api
