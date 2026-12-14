import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import { evaluarContrasena } from '../auth/passwordStrength'
import { useAuth } from '../auth/useAuth'

interface PropsRestablecerContrasena {
  token: string
  navegar: (ruta: string) => void
}

export default function RestablecerContrasena({
  token,
  navegar,
}: PropsRestablecerContrasena) {
  const { resetPassword } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmacion, setConfirmacion] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const evaluacion = evaluarContrasena(password)

  const manejarEnvio = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (!token) {
      setError('El enlace no contiene un token de recuperación.')
      return
    }
    if (evaluacion.nivel === 'Débil') {
      setError('La contraseña es débil. Revisa los requisitos indicados.')
      return
    }
    if (password !== confirmacion) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setEnviando(true)
    setError('')
    try {
      setMensaje(await resetPassword(token, password))
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'No se pudo restablecer la contraseña.',
      )
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="pagina pagina-acceso">
      <section className="tarjeta-acceso">
        <span className="etiqueta">Recupera tu cuenta</span>
        <h1>Elige una nueva contraseña</h1>
        {mensaje ? (
          <div className="mensaje-exito" role="status">
            {mensaje}
            <Button variante="texto" onClick={() => navegar('/login')}>
              Ir a iniciar sesión
            </Button>
          </div>
        ) : (
          <>
            {!token && (
              <p className="mensaje-error" role="alert">
                El enlace no contiene un token de recuperación.
              </p>
            )}
            <form className="formulario" onSubmit={manejarEnvio}>
              <label>
                Nueva contraseña
                <input
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(evento) => setPassword(evento.target.value)}
                  required
                />
              </label>
              <div className="fortaleza">
                <span>
                  Fortaleza: <strong>{evaluacion.nivel}</strong>
                </span>
                <i className={`barra-fortaleza ${evaluacion.nivel.toLowerCase()}`} />
              </div>
              <ul className="requisitos-contrasena" aria-label="Requisitos de contraseña">
                <li className={evaluacion.longitudMinima ? 'cumplido' : undefined}>Mínimo 8 caracteres</li>
                <li className={evaluacion.tieneMayuscula ? 'cumplido' : undefined}>Una mayúscula</li>
                <li className={evaluacion.tieneMinuscula ? 'cumplido' : undefined}>Una minúscula</li>
                <li className={evaluacion.tieneNumero ? 'cumplido' : undefined}>Un número</li>
                <li className={evaluacion.tieneSimbolo ? 'cumplido' : undefined}>Un símbolo</li>
              </ul>
              <label>
                Confirmar contraseña
                <input
                  type="password"
                  autoComplete="new-password"
                  value={confirmacion}
                  onChange={(evento) => setConfirmacion(evento.target.value)}
                  required
                />
              </label>
              {error && (
                <p className="mensaje-error" role="alert">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={!token || enviando}>
                {enviando ? 'Guardando…' : 'Guardar nueva contraseña'}
              </Button>
            </form>
          </>
        )}
      </section>
    </main>
  )
}
