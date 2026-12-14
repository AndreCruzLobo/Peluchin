import { useState, type FormEvent } from 'react'
import { useAnimals } from '../animals/useAnimals'
import { useAdoptions } from '../adoptions/useAdoptions'
import { useAuth } from '../auth/useAuth'
import Button from '../components/Button'

interface PropsSolicitud {
  id: number
  navegar: (ruta: string) => void
}

export default function SolicitudAdopcion({ id, navegar }: PropsSolicitud) {
  const { animals, isLoading, loadError } = useAnimals()
  const { crearSolicitud } = useAdoptions()
  const { user } = useAuth()
  // El animal llega desde AnimalDetail mediante la ruta /solicitud/:id.
  const animal = animals.find((item) => item.id === id && item.activo)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState('')
  // Prefill con información de perfil para evitar volver a escribirla.
  const [formulario, setFormulario] = useState({
    nombreCompleto: user ? `${user.nombre} ${user.apellido}`.trim() : '',
    email: user?.email ?? '',
    telefono: user?.telefono ?? '',
    direccion: '',
    motivo: '',
    tieneOtrosAnimales: '' as '' | 'Sí' | 'No',
    tieneEspacio: '' as '' | 'Sí' | 'No',
    aceptaLey700: false,
  })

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
          <h1>Selecciona un animal para continuar</h1>
          <Button onClick={() => navegar('/adopta')}>Ver animales</Button>
        </div>
      </main>
    )
  }

  if (animal.estado !== 'Disponible') {
    return (
      <main className="pagina">
        <div className="contenedor estado-vacio">
          <h1>Este animal ya no recibe solicitudes</h1>
          <Button onClick={() => navegar('/adopta')}>Ver otros animales</Button>
        </div>
      </main>
    )
  }

  // preventDefault evita la recarga; la solicitud se guarda mediante la API autenticada.
  const manejarEnvio = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    if (!user) {
      setError('Inicia sesión para enviar una solicitud.')
      return
    }

    if (formulario.telefono.replace(/\D/g, '').length < 7) {
      setError('Ingresa un teléfono de contacto válido.')
      return
    }

    if (formulario.motivo.trim().length < 10) {
      setError('Cuéntanos un poco más sobre tu motivo de adopción (mínimo 10 caracteres).')
      return
    }

    if (!formulario.aceptaLey700) {
      setError('Debes aceptar la declaración de tenencia responsable bajo la Ley 700.')
      return
    }

    const mensajeError = await crearSolicitud({
      animalId: animal.id,
      animalNombre: animal.nombre,
      animalImagen: animal.imagen,
      usuarioId: user.id,
      usuarioNombre: formulario.nombreCompleto.trim(),
      usuarioEmail: formulario.email.trim(),
      telefono: formulario.telefono.trim(),
      direccion: formulario.direccion.trim(),
      motivo: formulario.motivo.trim(),
      tieneOtrosAnimales: formulario.tieneOtrosAnimales as 'Sí' | 'No',
      tieneEspacio: formulario.tieneEspacio as 'Sí' | 'No',
      aceptaLey700: formulario.aceptaLey700,
    })

    if (mensajeError) {
      setError(mensajeError)
      return
    }

    setError('')
    setEnviado(true)
  }

  return (
    <main className="pagina">
      <div className="contenedor contenido-solicitud">
        <div className="encabezado-pagina">
          <span className="etiqueta">Paso final</span>
          <h1>Solicitud de adopción</h1>
          <p>
            Cuéntanos un poco sobre ti. Revisaremos tu solicitud con atención y
            cariño.
          </p>
        </div>

        <div className="animal-solicitud">
          <img src={animal.imagen} alt={animal.nombre} />
          <div>
            <span>Estás solicitando adoptar a</span>
            <strong>{animal.nombre}</strong>
            <p>
              {animal.especie} · {animal.edad}
            </p>
          </div>
        </div>

        {enviado ? (
          <div className="confirmacion">
            <span>✓</span>
            <h2>¡Solicitud enviada!</h2>
            <p>
              Tu solicitud para {animal.nombre}               se registró con estado
              {' '}<strong>Pendiente</strong>. El albergue podrá revisarla desde
              su panel administrativo.
            </p>
            <Button onClick={() => navegar('/mis-solicitudes')}>
              Ver mis solicitudes
            </Button>
          </div>
        ) : (
          <form
            className="formulario formulario-amplio"
            onSubmit={manejarEnvio}
          >
            <div className="fila-formulario">
              <label>
                Nombre completo
                <input
                  value={formulario.nombreCompleto}
                  onChange={(evento) => setFormulario({ ...formulario, nombreCompleto: evento.target.value })}
                  required
                  placeholder="Tu nombre y apellido"
                />
              </label>
              <label>
                Correo electrónico
                <input
                  type="email"
                  value={formulario.email}
                  onChange={(evento) => setFormulario({ ...formulario, email: evento.target.value })}
                  required
                  placeholder="tu@correo.com"
                />
              </label>
            </div>

            <div className="fila-formulario">
              <label>
                Teléfono
                <input
                  type="tel"
                  value={formulario.telefono}
                  onChange={(evento) => setFormulario({ ...formulario, telefono: evento.target.value })}
                  required
                  placeholder="700 00000"
                />
              </label>
              <label>
                Dirección
                <input
                  value={formulario.direccion}
                  onChange={(evento) => setFormulario({ ...formulario, direccion: evento.target.value })}
                  required
                  placeholder="Zona y ciudad"
                />
              </label>
            </div>

            <label>
              ¿Por qué quieres adoptar?
              <textarea
                value={formulario.motivo}
                onChange={(evento) => setFormulario({ ...formulario, motivo: evento.target.value })}
                required
                rows={4}
                placeholder="Cuéntanos qué significa para ti adoptar..."
              />
            </label>

            <label>
              ¿Tienes otros animales?
              <select
                value={formulario.tieneOtrosAnimales}
                onChange={(evento) => setFormulario({ ...formulario, tieneOtrosAnimales: evento.target.value as '' | 'Sí' | 'No' })}
                required
              >
                <option value="">Selecciona una opción</option>
                <option>Sí</option>
                <option>No</option>
              </select>
            </label>

            <label>
              ¿Tienes espacio adecuado para el animal?
              <select
                value={formulario.tieneEspacio}
                onChange={(evento) => setFormulario({ ...formulario, tieneEspacio: evento.target.value as '' | 'Sí' | 'No' })}
                required
              >
                <option value="">Selecciona una opción</option>
                <option>Sí</option>
                <option>No</option>
              </select>
            </label>

            <div className="declaracion-ley700">
              <p className="declaracion-titulo">
                Compromiso de bienestar animal (Ley 700 - Bolivia)
              </p>
              <label className="checkbox-legal">
                <input
                  type="checkbox"
                  checked={formulario.aceptaLey700}
                  onChange={(evento) =>
                    setFormulario({ ...formulario, aceptaLey700: evento.target.checked })
                  }
                  required
                />
                <span>
                  Acepto la verificación presencial de mi cédula de identidad (CI), la
                  visita obligatoria al albergue, la firma del compromiso físico bajo la{' '}
                  <strong>Ley 700</strong> contra la crueldad y maltrato animal, y la
                  prohibición expresa de vender, regalar o entregar al animal a terceros.
                </span>
              </label>
            </div>

            {error && <p className="mensaje-error" role="alert">{error}</p>}
            <Button type="submit">Enviar solicitud</Button>
          </form>
        )}
      </div>
    </main>
  )
}
