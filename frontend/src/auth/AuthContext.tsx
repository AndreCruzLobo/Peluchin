import { useEffect, useState, type ReactNode } from 'react'
import { apiRequest } from './api'
import {
  AuthContext,
  type AuthSession,
  type RegistrationData,
  type SessionUser,
} from './auth-context'

const TOKEN_KEY = 'peluchin.access-token.v1'
const LEGACY_USERS_KEY = 'peluchin.users.v1'
const LEGACY_SESSION_KEY = 'peluchin.session.v1'

interface PasswordResetResponse {
  message: string
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [token, setToken] = useState<string | null>(
    () => sessionStorage.getItem(TOKEN_KEY),
  )
  const [isReady, setIsReady] = useState(
    () => !sessionStorage.getItem(TOKEN_KEY),
  )

  useEffect(() => {
    let active = true
    localStorage.removeItem(LEGACY_USERS_KEY)
    localStorage.removeItem(LEGACY_SESSION_KEY)

    if (!token) return () => {
      active = false
    }

    void apiRequest<SessionUser>('/auth/me', { token })
      .then((sessionUser) => {
        if (active) setUser(sessionUser)
      })
      .catch(() => {
        if (active) {
          sessionStorage.removeItem(TOKEN_KEY)
          setToken(null)
          setIsReady(true)
        }
      })
      .finally(() => {
        if (active) setIsReady(true)
      })

    return () => {
      active = false
    }
  }, [token])

  const startSession = (session: AuthSession) => {
    sessionStorage.setItem(TOKEN_KEY, session.accessToken)
    setToken(session.accessToken)
    setUser(session.user)
  }

  const login = async (
    identifier: string,
    password: string,
    recaptchaToken: string,
  ) => {
    const session = await apiRequest<AuthSession>('/auth/login', {
      method: 'POST',
      body: { identifier, password, recaptchaToken },
    })
    startSession(session)
    return session.user
  }

  const register = async (data: RegistrationData) => {
    const session = await apiRequest<AuthSession>('/auth/register', {
      method: 'POST',
      body: data,
    })
    startSession(session)
    return session.user
  }

  const logout = async () => {
    const activeToken = token
    try {
      if (activeToken) {
        await apiRequest<{ message: string }>('/auth/logout', {
          method: 'POST',
          token: activeToken,
        })
      }
    } finally {
      sessionStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
    }
  }

  const requestPasswordReset = async (
    email: string,
    recaptchaToken: string,
  ) => {
    const result = await apiRequest<PasswordResetResponse>(
      '/auth/password/forgot',
      {
        method: 'POST',
        body: { email, recaptchaToken },
      },
    )
    return result.message
  }

  const resetPassword = async (resetToken: string, password: string) => {
    const result = await apiRequest<PasswordResetResponse>(
      '/auth/password/reset',
      {
        method: 'POST',
        body: { token: resetToken, password },
      },
    )
    return result.message
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isReady,
        login,
        register,
        logout,
        requestPasswordReset,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
