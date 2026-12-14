import { useState } from 'react'
import { useAnimals } from '../../animals/useAnimals'

interface PropsAnimales {
  navegar: (ruta: string) => void
}

type FiltroActivo = 'activos' | 'inactivos' | 'todos'

export default function Animales({ navegar }: PropsAnimales) {
  // La tabla lee y modifica el mismo catálogo usado por las páginas públicas.
  const { animals, isLoading, loadError, deleteAnimal, restoreAnimal } = useAnimals()
  const [filtro, setFiltro] = useState<FiltroActivo>('activos')
  const [error, setError] = useState('')

  const totalActivos = animals.filter((animal) => animal.activo).length
  const totalInactivos = animals.length - totalActivos

  const animalesVisibles = animals.filter((animal) => {
    if (filtro === 'activos') return animal.activo
    if (filtro === 'inactivos') return !animal.activo
    return true
  })

  const desactivarAnimal = async (id: number, nombre: string) => {
    const confirmado = window.confirm(
      `¿Desactivar a ${nombre} del catálogo público? El registro se conservará en el historial y podrás restaurarlo cuando quieras.`,
    )
    if (confirmado) {
      try {
        await deleteAnimal(id)
        setError('')
      } catch (requestError) {
        setError(requestError instanceof Error ? requestError.message : 'No se pudo desactivar el animal.')
      }
    }
  }

  const restaurarAnimal = async (id: number) => {
    try {
      await restoreAnimal(id)
      setError('')
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'No se pudo restaurar el animal.')
    }
  }

  return (
    <main className="pagina-admin">
      <div className="contenedor">
        <div className="encabezado-admin">
          <div>
            <span className="etiqueta">Administración</span>
            <h1>Animales</h1>
            <p>Gestiona los registros del albergue (con eliminación lógica).</p>
          </div>
          <button
            className="boton-admin"
            onClick={() => navegar('/admin/animal-form')}
          >
            + Registrar animal
          </button>
        </div>

        <div className="filtros-admin" role="group" aria-label="Filtrar animales por estado de registro">
          <button
            type="button"
            className={filtro === 'activos' ? 'filtro-activo' : ''}
            onClick={() => setFiltro('activos')}
          >
            Activos ({totalActivos})
          </button>
          <button
            type="button"
            className={filtro === 'inactivos' ? 'filtro-activo' : ''}
            onClick={() => setFiltro('inactivos')}
          >
            Inactivos ({totalInactivos})
          </button>
          <button
            type="button"
            className={filtro === 'todos' ? 'filtro-activo' : ''}
            onClick={() => setFiltro('todos')}
          >
            Todos ({animals.length})
          </button>
        </div>

        {(loadError || error) && (
          <p className="mensaje-error" role="alert">{error || loadError}</p>
        )}

        {isLoading ? (
          <p className="estado-vacio" role="status">Cargando catálogo…</p>
        ) : loadError ? null : (
        <div className="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Animal</th>
                <th>Especie</th>
                <th>Edad</th>
                <th>Estado</th>
                <th>Registro</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {animalesVisibles.map((animal) => (
                <tr key={animal.id} className={!animal.activo ? 'fila-inactiva' : undefined}>
                  <td>
                    <strong>{animal.nombre}</strong>
                  </td>
                  <td>{animal.especie}</td>
                  <td>{animal.edad}</td>
                  <td>
                    <span
                      className={`estado estado-${animal.estado
                        .toLowerCase()
                        .replace(' ', '-')}`}
                    >
                      {animal.estado}
                    </span>
                  </td>
                  <td>
                    <span className={`estado ${animal.activo ? 'estado-disponible' : 'estado-eliminado'}`}>
                      {animal.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="acciones-tabla">
                    <button onClick={() => navegar(`/animal/${animal.id}`)}>
                      Ver
                    </button>
                    <button
                      onClick={() => navegar(`/admin/animal-form/${animal.id}`)}
                    >
                      Editar
                    </button>
                    {animal.activo ? (
                      <button
                        className="accion-peligro"
                        onClick={() => desactivarAnimal(animal.id, animal.nombre)}
                      >
                        Desactivar
                      </button>
                    ) : (
                      <button
                        onClick={() => void restaurarAnimal(animal.id)}
                      >
                        Restaurar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {!animalesVisibles.length && (
                <tr>
                  <td colSpan={6}>
                    {filtro === 'inactivos'
                      ? 'No hay animales desactivados.'
                      : 'Todavía no hay animales registrados.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </main>
  )
}
