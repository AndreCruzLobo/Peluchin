import { useContext } from 'react'
import { AnimalContext } from './animal-context'

// Las páginas usan este hook para leer o modificar el mismo catálogo.
export function useAnimals() {
  const context = useContext(AnimalContext)
  if (!context) throw new Error('useAnimals debe usarse dentro de AnimalProvider')
  return context
}