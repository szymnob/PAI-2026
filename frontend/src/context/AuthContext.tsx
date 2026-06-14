import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

interface User {
  id: number
  email: string
  role: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  login: (user: User, token: string) => void
  logout: () => void
  isAuthenticated: boolean
}

interface AuthState {
  user: User | null
  token: string | null
}

function loadStoredAuth(): AuthState {
  const storedUser = localStorage.getItem('user')
  const storedToken = localStorage.getItem('access_token')

  if (!storedUser || !storedToken) {
    return { user: null, token: null }
  }

  try {
    return {
      user: JSON.parse(storedUser) as User,
      token: storedToken,
    }
  } catch {
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
    return { user: null, token: null }
  }
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>(loadStoredAuth)

  const login = (user: User, token: string) => {
    setAuth({ user, token })
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('access_token', token)
  }

  const logout = () => {
    setAuth({ user: null, token: null })
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
  }

  useEffect(() => {
    window.addEventListener('auth:expired', logout)
    return () => window.removeEventListener('auth:expired', logout)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        login,
        logout,
        isAuthenticated: Boolean(auth.token),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
