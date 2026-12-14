import { useEffect, useState, type FormEvent } from 'react'
import { apiRequest } from '../auth/api'
import { useAuth } from '../auth/useAuth'
import Button from '../components/Button'

type TipoDonacion = 'Dinero' | 'Alimento' | 'Medicamentos' | 'Insumos'

interface Donation {
  id: string
  tipo: TipoDonacion
  descripcion: string
  montoBs?: number
  estado: string
  fecha: string
}

interface PropsDonaciones {
  navegar: (ruta: string) => void
}

export default function Donaciones({ navegar }: PropsDonaciones) {
  const { user, token } = useAuth()
  const [donations, setDonations] = useState<Donation[]>([])
  const [tipo, setTipo] = useState<TipoDonacion>('Alimento')
  const [descripcion, setDescripcion] = useState('')
  const [monto, setMonto] = useState('')
  const [isLoading, setIsLoading] = useState(Boolean(token))
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!token || user?.role !== 'user') return
    let active = true
    void apiRequest<Donation[]>('/donations/mine', { token })
      .then((result) => {
        if (active) setDonations(result)
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'No se pudieron cargar tus donaciones.')
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [token, user?.role])

  const registrarDonacion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) {
      navegar('/login')
      return
    }
    setIsSaving(true)
    setError('')
    setSuccess('')
    try {
      const donation = await apiRequest<Donation>('/donations', {
        method: 'POST',
        token,
        body: {
          tipo,
          descripcion,
          ...(tipo === 'Dinero' ? { montoBs: Number(monto) } : {}),
        },
      })
      setDonations((current) => [donation, ...current])
      setDescripcion('')
      setMonto('')
      setSuccess('Registramos tu intención de donación. El albergue coordinará la entrega; no se realizó ningún pago en línea.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo registrar la donación.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <main className="pagina">
      <div className="contenedor contenido-solicitud">
        <div className="encabezado-pagina">
          <span className="etiqueta">Apoya al albergue</span>
          <h1>Donaciones</h1>
          <p>Registra una intención de apoyo. Esta plataforma no cobra ni procesa pagos: el albergue coordinará contigo la entrega.</p>
        </div>

        {!user ? (
          <div className="estado-vacio">
            <p>Inicia sesión para registrar y consultar tus donaciones.</p>
            <Button onClick={() => navegar('/login')}>Iniciar sesión</Button>
          </div>
        ) : user.role !== 'user' ? (
          <p className="estado-vacio">Las donaciones se registran desde una cuenta de usuario y se revisan en administración.</p>
        ) : (
          <>
            <form className="formulario formulario-amplio" onSubmit={registrarDonacion}>
              <label>
                Tipo de apoyo
                <select value={tipo} onChange={(event) => setTipo(event.target.value as TipoDonacion)}>
                  <option>Alimento</option>
                  <option>Medicamentos</option>
                  <option>Insumos</option>
                  <option>Dinero</option>
                </select>
              </label>
              {tipo === 'Dinero' && (
                <label>
                  Monto propuesto (Bs)
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={monto}
                    onChange={(event) => setMonto(event.target.value)}
                    required
                  />
                </label>
              )}
              <label>
                Descripción
                <textarea
                  value={descripcion}
                  onChange={(event) => setDescripcion(event.target.value)}
                  minLength={5}
                  maxLength={500}
                  rows={3}
                  placeholder="Indica qué deseas aportar o coordinar."
                  required
                />
              </label>
              {error && <p className="mensaje-error" role="alert">{error}</p>}
              {success && <p className="mensaje-exito" role="status">{success}</p>}
              <Button type="submit" disabled={isSaving}>
                {isSaving ? 'Registrando…' : 'Registrar intención'}
              </Button>
            </form>

            <section className="panel-modulo">
              <h2>Mis donaciones</h2>
              {isLoading ? (
                <p role="status">Cargando donaciones…</p>
              ) : donations.length ? (
                <ul className="lista-registros">
                  {donations.map((donation) => (
                    <li key={donation.id}>
                      <strong>{donation.estado} · {donation.tipo}</strong>
                      <span>{donation.descripcion}</span>
                      {donation.montoBs !== undefined && <span>Bs {donation.montoBs}</span>}
                      <small>{new Date(donation.fecha).toLocaleDateString('es-BO')}</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Aún no has registrado donaciones.</p>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}
