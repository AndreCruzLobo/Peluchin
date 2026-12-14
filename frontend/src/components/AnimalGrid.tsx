import type { Animal } from '../types/Animal'
import AnimalCard from './AnimalCard'

interface PropsGrilla {
  animales: Animal[]
  abrirDetalle: (id: number) => void
  // DESPUÉS: la prop atraviesa AnimalGrid porque Home no usa AnimalCard directamente.
  destacado?: boolean
}

export default function AnimalGrid({ animales, abrirDetalle, destacado = false }: PropsGrilla) {
  // Esta grilla recibe datos completos o filtrados desde Home o Adopta.
  // Así, el componente no conoce el origen ni las reglas de filtrado.
  if (!animales.length) {
    return (
      <p className="sin-resultados">
        No encontramos animalitos con estos filtros.
      </p>
    )
  }

  // map convierte cada registro en una tarjeta y key permite a React identificarla.
  return (
    <div className="grilla-animales">
      {animales.map((animal) => (
        <AnimalCard
          key={animal.id}
          animal={animal}
          abrirDetalle={abrirDetalle}
          // DESPUÉS: se reenvía el valor a cada tarjeta.
          destacado={destacado}
        />
      ))}
    </div>
  )
}
