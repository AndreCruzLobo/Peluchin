import { useAnimals } from '../animals/useAnimals'
import { useAuth } from '../auth/useAuth'
import Button from '../components/Button'

interface PropsDetalle {
  id: number
  navegar: (ruta: string) => void
}

export default function AnimalDetail({ id, navegar }: PropsDetalle) {
  const { animals, isLoading, loadError } = useAnimals()
  const { user } = useAuth()
  // Busca el animal elegido por AnimalCard o por la URL de la aplicación.
  // Si está desactivado lógicamente, solo el administrador puede inspeccionarlo.
  const registro = animals.find((item) => item.id === id)
  const animal = registro && (registro.activo || user?.role === 'admin') ? registro : undefined
  if (isLoading) {
    return <main className="pagina"><div className="contenedor estado-vacio" role="status">Cargando información del animal…</div></main>
  }
  if (loadError) {
    return <main className="pagina"><div className="contenedor estado-vacio"><p className="mensaje-error" role="alert">{loadError}</p><Button onClick={() => navegar('/adopta')}>Volver a adopta</Button></div></main>
  }
  if (!animal) {
    return (
      <main className="pagina">
        <div className="contenedor estado-vacio">
          <h1>Este animalito no fue encontrado</h1>
          <Button onClick={() => navegar('/adopta')}>Volver a adopta</Button>
        </div>
      </main>
    )
  }

  const claseEstado = `estado estado-${animal.estado.toLowerCase().replace(' ', '-')}`

  return (
    <main className="pagina">
      <div className="contenedor">
        <button className="volver" onClick={() => navegar('/adopta')}>
          ← Volver a animales
        </button>

        <article className="detalle-animal">
          <div className="imagen-detalle">
            <img src={animal.imagen} alt={animal.nombre} />
            <span className={claseEstado}>{animal.estado}</span>
          </div>

          <div className="informacion-detalle">
            <span className="etiqueta">Buscando un hogar</span>
            <h1>{animal.nombre}</h1>
            <p className="datos-detalle">
              {animal.especie} · {animal.edad} · {animal.sexo}
            </p>
            <p>{animal.descripcion}</p>

            <div className="ficha-animal">
              <div>
                <span>⌖</span>
                <p>
                  <strong>Ubicación</strong>
                  {animal.ubicacion}
                </p>
              </div>
              <div>
                <span>♡</span>
                <p>
                  <strong>Estado</strong>
                  {animal.estado}
                </p>
              </div>
            </div>

            {/* Solo los animales activos y disponibles pueden iniciar una solicitud de adopción. */}
            {!animal.activo ? (
              <p className="mensaje-error">
                Este registro está desactivado lógicamente y no aparece en el catálogo público.
              </p>
            ) : animal.estado === 'Disponible' ? (
              <Button onClick={() => navegar(`/solicitud/${animal.id}`)}>
                Quiero adoptar a {animal.nombre}
              </Button>
            ) : (
              <Button variante="secundario" onClick={() => navegar('/adopta')}>
                Ver otros animales
              </Button>
            )}
          </div>
        </article>
      </div>
    </main>
  )
}
