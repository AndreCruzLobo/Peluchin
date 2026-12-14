import { createContext } from 'react'
import type { Animal } from '../types/Animal'

export type NewAnimal = Omit<Animal, 'id' | 'activo'>

export interface AnimalContextValue {
  animals: Animal[]
  isLoading: boolean
  loadError: string
  addAnimal: (animal: NewAnimal) => Promise<void>
  updateAnimal: (animal: Animal) => Promise<void>
  reflejarAdopcion: (id: number) => void
  deleteAnimal: (id: number) => Promise<void>
  restoreAnimal: (id: number) => Promise<void>
}

// El contexto es la fuente compartida entre catálogo y panel administrativo.
export const AnimalContext = createContext<AnimalContextValue | null>(null)