import { useEffect, useState } from 'react'
import AnimalGrid from '../components/AnimalGrid'
import { useAnimals } from '../animals/useAnimals'

interface PropsAdopta {
  navegar: (ruta: string) => void
}

export default function Adopta({ navegar }: PropsAdopta) {
  const { animals, isLoading, loadError } = useAnimals()
  // El estado representa los valores seleccionados por el usuario en cada select.
  const [especie, setEspecie] = useState('Todos')
  const [estado, setEstado] = useState('Disponible')
  /* preg 4 antes: no había un efecto para reaccionar al filtro; solo
   * se recalculaba la lista durante el renderizado.
   * despues:  este efecto cambia el título del navegador cuando cambia especie. */
  useEffect(() => {
    const textoFiltro = especie === 'Todos' ? 'Todos los peluditos' : `${especie}s`
    document.title = `Peluchín · Adopta (${textoFiltro})`
  // [especie] hace que no se ejecute cuando únicamente cambia estado.
  }, [especie]) //dependencia
  // El filtro se recalcula en cada render; oculta los animales desactivados lógicamente.
  const animalesFiltrados = animals.filter(
    (animal) =>
      animal.activo &&
      (especie === 'Todos' || animal.especie === especie) &&
      (estado === 'Todos' || animal.estado === estado),
  )

  return (
    <main className="pagina">
      <div className="contenedor">
        <div className="encabezado-pagina">
          <span className="etiqueta">Adopción responsable</span>
          <h1>Encuentra a tu nuevo compañero</h1>
          <p>
            Detrás de cada mirada hay una historia que puede continuar contigo.
            Conócelos y encuentra a tu mejor amigo.
          </p>
        </div>

        <div className="filtros">
          <label>
            Especie
            <select value={especie} onChange={(evento) => setEspecie(evento.target.value)}>
              <option>Todos</option>
              <option>Perro</option>
              <option>Gato</option>
            </select>
          </label>
          <label>
            Estado
            <select value={estado} onChange={(evento) => setEstado(evento.target.value)}>
              <option>Disponible</option>
              <option>Todos</option>
              <option>En proceso</option>
              <option>Adoptado</option>
            </select>
          </label>
        </div>

        {isLoading && <p className="estado-vacio" role="status">Cargando catálogo…</p>}
        {loadError && <p className="mensaje-error" role="alert">{loadError}</p>}
        {!isLoading && !loadError && (
          <AnimalGrid
            animales={animalesFiltrados}
            abrirDetalle={(id) => navegar(`/animal/${id}`)}
          />
        )}
      </div>
    </main>
  )
}
