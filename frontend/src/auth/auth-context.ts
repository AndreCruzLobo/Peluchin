import { createContext } from 'react'

export type UserRole = 'user' | 'admin'

// Los datos públicos de sesión nunca incluyen la contraseña.
export interface SessionUser {
  id: string
  nombre: string
  apellido: string
  email: string
  telefono: string
  role: UserRole
}

export interface AuthSession {
  accessToken: string
  user: SessionUser
}

export interface RegistrationData {
  nombre: string
  apellido: string
  email: string
  telefono: string
  password: string
  recaptchaToken: string
}

export interface AuthContextValue {
  user: SessionUser | null
  token: string | null
  isReady: boolean
  login: (
    identifier: string,
    password: string,
    recaptchaToken: string,
  ) => Promise<SessionUser>
  register: (data: RegistrationData) => Promise<SessionUser>
  logout: () => Promise<void>
  requestPasswordReset: (
    email: string,
    recaptchaToken: string,
  ) => Promise<string>
  resetPassword: (token: string, password: string) => Promise<string>
}

export const AuthContext = createContext<AuthContextValue | null>(null)