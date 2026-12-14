import { useState } from 'react'
import Button from '../components/Button'
import { useAuth } from '../auth/useAuth'

interface PropsProfile {
  navegar: (ruta: string) => void
}

export default function Profile({ navegar }: PropsProfile) {
  const { user, logout } = useAuth()
  const [error, setError] = useState('')

  if (!user) return null

  const cerrarSesion = async () => {
    try {
      await logout()
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'No se pudo registrar la salida en el servidor.',
      )
    }
    navegar('/inicio')
  }

  return (
    <main className="pagina pagina-acceso">
      <section className="tarjeta-acceso">
        <span className="etiqueta">Mi cuenta</span>
        <h1>Perfil</h1>
        <p>Tipo de cuenta: {user.role === 'admin' ? 'Administrador' : 'Usuario'}</p>
        <dl className="perfil-datos">
          <div><dt>Nombre</dt><dd>{user.nombre} {user.apellido}</dd></div>
          <div><dt>Correo</dt><dd>{user.email}</dd></div>
          <div><dt>Teléfono</dt><dd>{user.telefono || 'No registrado'}</dd></div>
        </dl>
        {error && (
          <p className="mensaje-error" role="alert">
            {error}
          </p>
        )}
        <Button variante="secundario" onClick={cerrarSesion}>Cerrar sesión</Button>
        {user.role === 'admin' && (
          <Button onClick={() => navegar('/admin')}>Volver al panel</Button>
        )}
      </section>
    </main>
  )
}