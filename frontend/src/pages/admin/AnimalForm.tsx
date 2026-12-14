import { useState, type FormEvent } from 'react'
import Button from '../../components/Button'
import { useAnimals } from '../../animals/useAnimals'
import type { NewAnimal } from '../../animals/animal-context'
import type { Animal } from '../../types/Animal'

interface PropsFormularioAnimal {
  navegar: (ruta: string) => void
  id?: number
}

export default function AnimalForm({ navegar, id }: PropsFormularioAnimal) {
  const { animals, isLoading, loadError, addAnimal, updateAnimal } = useAnimals()
  // Si llega un id, el formulario usa los datos actuales del animal para editarlo.
  const animalExistente = id === undefined ? undefined : animals.find((animal) => animal.id === id)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [guardado, setGuardado] = useState(false)

  // Estado del formulario: todos los inputs reflejan este objeto de React.
  const [formulario, setFormulario] = useState<NewAnimal>(() => ({
    nombre: animalExistente?.nombre ?? '',
    especie: animalExistente?.especie ?? 'Perro',
    edad: animalExistente?.edad ?? '',
    sexo: animalExistente?.sexo ?? 'Hembra',
    descripcion: animalExistente?.descripcion ?? '',
    imagen: animalExistente?.imagen ?? '',
    estado: animalExistente?.estado ?? 'Disponible',
    ubicacion: animalExistente?.ubicacion ?? 'La Paz',
  }))

  // Actualiza un solo campo sin modificar el objeto anterior.
  const cambiarCampo = <K extends keyof NewAnimal,>(
    campo: K,
    valor: NewAnimal[K],
  ) => {
    setFormulario((actual) => ({ ...actual, [campo]: valor }))
  }

  // La presencia de id determina si guardamos cambios o creamos un registro nuevo.
  const manejarEnvio = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    const datosAnimal = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      edad: formulario.edad.trim(),
      descripcion: formulario.descripcion.trim(),
      ubicacion: formulario.ubicacion.trim(),
    }

    try {
      if (animalExistente) {
        await updateAnimal({
          ...datosAnimal,
          id: animalExistente.id,
          activo: animalExistente.activo,
        })
        setMensaje('Los cambios se guardaron en el catálogo.')
      } else {
        await addAnimal(datosAnimal)
        setMensaje('El animal se agregó al catálogo.')
      }
      setError('')
      setGuardado(true)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'No se pudo guardar el animal.',
      )
    }
  }

  if (isLoading) {
    return <main className="pagina-admin"><div className="contenedor estado-vacio" role="status">Cargando catálogo…</div></main>
  }

  if (loadError) {
    return <main className="pagina-admin"><div className="contenedor estado-vacio"><p className="mensaje-error" role="alert">{loadError}</p><Button onClick={() => navegar('/admin/animales')}>Volver a animales</Button></div></main>
  }

  // Evita editar un id que ya no existe, por ejemplo si fue eliminado.
  if (id !== undefined && !animalExistente) {
    return (
      <main className="pagina-admin">
        <div className="contenedor estado-vacio">
          <h1>No encontramos ese animal</h1>
          <Button onClick={() => navegar('/admin/animales')}>Volver a animales</Button>
        </div>
      </main>
    )
  }

  return (
    <main className="pagina-admin">
      <div className="contenedor formulario-admin">
        <button
          className="volver"
          onClick={() => navegar('/admin/animales')}
        >
          ← Volver a animales
        </button>
        <span className="etiqueta">Administración</span>
        <h1>{id ? 'Editar animal' : 'Registrar animal'}</h1>
        <p>Completa los datos del animal para actualizar el catálogo del albergue.</p>

        {mensaje && (
          <div className="mensaje-exito" role="status">
            <p>{mensaje}</p>
            <Button variante="texto" onClick={() => navegar('/admin/animales')}>
              Volver a la lista
            </Button>
          </div>
        )}
        {error && <p className="mensaje-error" role="alert">{error}</p>}

        <form
          className="formulario formulario-amplio"
          onSubmit={manejarEnvio}
        >
          <div className="fila-formulario">
            <label>
              Nombre
              <input
                value={formulario.nombre}
                onChange={(evento) => cambiarCampo('nombre', evento.target.value)}
                required
              />
            </label>
            <label>
              Especie
              <select
                value={formulario.especie}
                onChange={(evento) => cambiarCampo('especie', evento.target.value as Animal['especie'])}
                required
              >
                <option>Perro</option>
                <option>Gato</option>
              </select>
            </label>
          </div>

          <div className="fila-formulario">
            <label>
              Edad
              <input
                value={formulario.edad}
                onChange={(evento) => cambiarCampo('edad', evento.target.value)}
                required
                placeholder="Ej. 2 años"
              />
            </label>
            <label>
              Sexo
              <select
                value={formulario.sexo}
                onChange={(evento) => cambiarCampo('sexo', evento.target.value as Animal['sexo'])}
                required
              >
                <option>Hembra</option>
                <option>Macho</option>
              </select>
            </label>
          </div>

          <label>
            Descripción
            <textarea
              value={formulario.descripcion}
              onChange={(evento) => cambiarCampo('descripcion', evento.target.value)}
              required
              rows={4}
              placeholder="Describe su personalidad y necesidades"
            />
          </label>
          <label>
            Imagen (URL)
            <input
              type="url"
              value={formulario.imagen}
              onChange={(evento) => cambiarCampo('imagen', evento.target.value)}
              placeholder="https://..."
              required
            />
          </label>
          <label>
            Estado
            <select
              value={formulario.estado}
              onChange={(evento) => cambiarCampo('estado', evento.target.value as Animal['estado'])}
              required
            >
              <option>Disponible</option>
              <option>En proceso</option>
              <option>Adoptado</option>
            </select>
          </label>
          <label>
            Ubicación
            <input
              value={formulario.ubicacion}
              onChange={(evento) => cambiarCampo('ubicacion', evento.target.value)}
              required
            />
          </label>
          <Button type="submit" disabled={guardado}>
            {id ? 'Guardar cambios' : 'Registrar animal'}
          </Button>
        </form>
      </div>
    </main>
  )
}
