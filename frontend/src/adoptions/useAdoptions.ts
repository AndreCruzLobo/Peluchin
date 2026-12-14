import { useContext } from 'react'
import { AdoptionContext } from './adoption-context'

// Hook de acceso al almacén de solicitudes desde cualquier pantalla.
export function useAdoptions() {
  const context = useContext(AdoptionContext)
  if (!context) throw new Error('useAdoptions debe usarse dentro de AdoptionProvider')
  return context
}