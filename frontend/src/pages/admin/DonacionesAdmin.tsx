import { useEffect, useState } from 'react'
import { apiRequest } from '../../auth/api'
import { useAuth } from '../../auth/useAuth'

interface Donation {
  id: string
  donante: string
  email: string
  tipo: string
  descripcion: string
  montoBs?: number
  estado: 'Pendiente' | 'Recibida' | 'Cancelada'
  fecha: string
}

export default function DonacionesAdmin() {
  const { token } = useAuth()
  const [donations, setDonations] = useState<Donation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return
    let active = true
    void apiRequest<Donation[]>('/donations', { token })
      .then((result) => {
        if (active) setDonations(result)
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : 'No se pudieron cargar las donaciones.')
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })
    return () => {
      active = false
    }
  }, [token])

  const cambiarEstado = async (donation: Donation, estado: 'Recibida' | 'Cancelada') => {
    if (!token) return
    try {
      const updated = await apiRequest<Donation>(`/donations/${donation.id}/status`, {
        method: 'PATCH',
        token,
        body: { estado },
      })
      setDonations((current) =>
        current.map((item) => item.id === donation.id ? updated : item),
      )
      setError('')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar la donación.')
    }
  }

  return (
    <main className="pagina-admin">
      <div className="contenedor">
        <div className="encabezado-admin">
          <div>
            <span className="etiqueta">Administración</span>
            <h1>Donaciones</h1>
            <p>Coordina la recepción de aportes; el sistema no procesa pagos.</p>
          </div>
        </div>
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        {isLoading ? (
          <p className="estado-vacio" role="status">Cargando donaciones…</p>
        ) : (
          <div className="tabla-contenedor">
            <table>
              <thead>
                <tr><th>Donante</th><th>Tipo</th><th>Detalle</th><th>Fecha</th><th>Estado y acciones</th></tr>
              </thead>
              <tbody>
                {donations.map((donation) => (
                  <tr key={donation.id}>
                    <td><strong>{donation.donante}</strong><br /><a href={`mailto:${donation.email}`}>{donation.email}</a></td>
                    <td>{donation.tipo}{donation.montoBs !== undefined ? ` · Bs ${donation.montoBs}` : ''}</td>
                    <td>{donation.descripcion}</td>
                    <td>{new Date(donation.fecha).toLocaleDateString('es-BO')}</td>
                    <td>
                      {donation.estado === 'Pendiente' ? (
                        <div className="acciones-tabla">
                          <button type="button" onClick={() => void cambiarEstado(donation, 'Recibida')}>Marcar recibida</button>
                          <button type="button" onClick={() => void cambiarEstado(donation, 'Cancelada')}>Cancelar</button>
                        </div>
                      ) : <span className="estado">{donation.estado}</span>}
                    </td>
                  </tr>
                ))}
                {!donations.length && <tr><td colSpan={5}>Aún no hay donaciones registradas.</td></tr>}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  )
}
