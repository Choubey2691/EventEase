/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eventease_user')) || null
    } catch {
      return null
    }
  })

  const login = async (credentials) => {
    const { data } = await authService.login(credentials)
    localStorage.setItem('eventease_token', data.token)
    localStorage.setItem('eventease_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const register = async (details) => {
    const { data } = await authService.register(details)
    localStorage.setItem('eventease_token', data.token)
    localStorage.setItem('eventease_user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem('eventease_token')
    localStorage.removeItem('eventease_user')
    setUser(null)
  }

  const value = useMemo(() => ({ user, login, register, logout }), [user])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
