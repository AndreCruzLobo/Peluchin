import { useEffect, useState, type ReactNode } from 'react'
import { apiRequest } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import type { Animal } from '../types/Animal'
import { AnimalContext, type NewAnimal } from './animal-context'

const LEGACY_ANIMALS_KEY = 'peluchin.animals.v1'

export function AnimalProvider({ children }: { children: ReactNode }) {
  const { token, user } = useAuth()
  const [animals, setAnimals] = useState<Animal[]>([])
  const [completedRequest, setCompletedRequest] = useState('')
  const [requestError, setRequestError] = useState<{ key: string; message: string } | null>(null)
  const requestKey =
    user?.role === 'admin' && token ? `admin:${token}` : 'public'
  const isLoading = completedRequest !== requestKey
  const loadError =
    requestError?.key === requestKey ? requestError.message : ''

  useEffect(() => {
    localStorage.removeItem(LEGACY_ANIMALS_KEY)
  }, [])

  useEffect(() => {
    let active = true
    const path = user?.role === 'admin' ? '/animals/admin/all' : '/animals'

    void apiRequest<Animal[]>(path, { token })
      .then((result) => {
        if (active) {
          setAnimals(result)
          setRequestError(null)
          setCompletedRequest(requestKey)
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setRequestError({
            key: requestKey,
            message: error instanceof Error ? error.message : 'No se pudo cargar el catálogo.',
          })
          setCompletedRequest(requestKey)
        }
      })

    return () => {
      active = false
    }
  }, [token, user?.role, requestKey])

  const addAnimal = async (newAnimal: NewAnimal) => {
    const created = await apiRequest<Animal>('/animals', {
      method: 'POST',
      token,
      body: newAnimal,
    })
    setAnimals((currentAnimals) => [...currentAnimals, created])
  }

  const updateAnimal = async (updatedAnimal: Animal) => {
    const updated = await apiRequest<Animal>(`/animals/${updatedAnimal.id}`, {
      method: 'PATCH',
      token,
      body: updatedAnimal,
    })
    setAnimals((currentAnimals) =>
      currentAnimals.map((animal) => (animal.id === updated.id ? updated : animal)),
    )
  }

  const reflejarAdopcion = (id: number) => {
    setAnimals((currentAnimals) =>
      currentAnimals.map((animal) =>
        animal.id === id ? { ...animal, estado: 'Adoptado' } : animal,
      ),
    )
  }

  const deleteAnimal = async (id: number) => {
    const updated = await apiRequest<Animal>(`/animals/${id}`, {
      method: 'DELETE',
      token,
    })
    setAnimals((currentAnimals) =>
      currentAnimals.map((animal) => (animal.id === id ? updated : animal)),
    )
  }

  const restoreAnimal = async (id: number) => {
    const restored = await apiRequest<Animal>(`/animals/${id}/restore`, {
      method: 'PATCH',
      token,
    })
    setAnimals((currentAnimals) =>
      currentAnimals.map((animal) =>
        animal.id === id ? restored : animal,
      ),
    )
  }

  return (
    <AnimalContext.Provider
      value={{
        animals:
          user?.role === 'admin'
            ? animals
            : animals.filter((animal) => animal.activo),
        isLoading,
        loadError,
        addAnimal,
        updateAnimal,
        reflejarAdopcion,
        deleteAnimal,
        restoreAnimal,
      }}
    >
      {children}
    </AnimalContext.Provider>
  )
}