import { useContext } from 'react'
import { AuthContext } from './auth-context'

// Este hook permite que cualquier pantalla consulte la sesión compartida.
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return context
}