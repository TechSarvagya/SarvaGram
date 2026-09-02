'use client'

import { createContext, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import api from '../services/api'

const storageKeys = {
  access: 'access_token',
  refresh: 'refresh_token',
}

const readToken = (key) => {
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

const writeToken = (key, value) => {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(key, value)
  localStorage.removeItem(key)
}

const clearTokens = () => {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem(storageKeys.access)
  sessionStorage.removeItem(storageKeys.refresh)
  localStorage.removeItem(storageKeys.access)
  localStorage.removeItem(storageKeys.refresh)
}

const formatApiError = (data) => {
  if (!data) return 'Something went wrong. Please try again.'

  if (typeof data === 'string') return data
  if (typeof data.detail === 'string') return data.detail

  if (Array.isArray(data)) {
    if (typeof data[0] === 'string') return data[0]
    if (typeof data[0]?.detail === 'string') return data[0].detail
  }

  if (typeof data === 'object') {
    for (const value of Object.values(data)) {
      if (Array.isArray(value) && value.length > 0) {
        const first = value[0]
        if (typeof first === 'string') return first
        if (typeof first?.detail === 'string') return first.detail
      }

      if (typeof value === 'string') return value
      if (typeof value?.detail === 'string') return value.detail
    }
  }

  return 'Something went wrong. Please try again.'
}

export const AuthContext = createContext({
  user: null,
  loading: true,
  login: async () => ({ success: false, error: 'Auth unavailable' }),
  register: async () => ({ success: false, error: 'Auth unavailable' }),
  logout: () => {},
})

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    if (typeof window === 'undefined') return

    const access_token = readToken(storageKeys.access)
    if (access_token) {
      try {
        const response = await api.get('/auth/users/me/')
        setUser(response.data)
      } catch (error) {
        clearTokens()
        setUser(null)
      }
    } else {
      setUser(null)
    }

    setLoading(false)
  }

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login/', {
        username: email,
        password,
      })
      writeToken(storageKeys.access, response.data.access)
      writeToken(storageKeys.refresh, response.data.refresh)
      await checkAuth()
      router.push('/')
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: formatApiError(error.response?.data),
      }
    }
  }

  const register = async (username, email, password, passwordConfirmation) => {
    try {
      await api.post('/auth/register/', {
        username,
        email,
        password,
        password_confirmation: passwordConfirmation || password,
      })
      return await login(username, password)
    } catch (error) {
      return {
        success: false,
        error: formatApiError(error.response?.data),
      }
    }
  }

  const logout = () => {
    clearTokens()
    setUser(null)
    router.push('/login')
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

