import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import GoogleRecaptcha from '../auth/GoogleRecaptcha'
import { useAuth } from '../auth/useAuth'

interface PropsRecuperarContrasena {
  navegar: (ruta: string) => void
}

export default function RecuperarContrasena({
  navegar,
}: PropsRecuperarContrasena) {
  const { requestPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null)
  const [captchaResetKey, setCaptchaResetKey] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const manejarEnvio = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (!recaptchaToken) {
      setError('Completa la verificación reCAPTCHA para continuar.')
      return
    }

    setEnviando(true)
    setError('')
    try {
      setMensaje(await requestPasswordReset(email, recaptchaToken))
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : 'No se pudo procesar la solicitud.',
      )
    } finally {
      setRecaptchaToken(null)
      setCaptchaResetKey((actual) => actual + 1)
      setEnviando(false)
    }
  }

  return (
    <main className="pagina pagina-acceso">
      <section className="tarjeta-acceso">
        <span className="etiqueta">Recupera tu cuenta</span>
        <h1>Restablecer contraseña</h1>
        <p>Te enviaremos instrucciones si existe una cuenta activa con ese correo.</p>

        {mensaje ? (
          <div className="mensaje-exito" role="status">
            {mensaje}
            {import.meta.env.DEV && (
              <p>
                En desarrollo, revisa la consola del backend para abrir el enlace.
              </p>
            )}
          </div>
        ) : (
          <form className="formulario" onSubmit={manejarEnvio}>
            <label>
              Correo electrónico
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                required
              />
            </label>
            <GoogleRecaptcha
              resetKey={captchaResetKey}
              onTokenChange={setRecaptchaToken}
            />
            {error && (
              <p className="mensaje-error" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" disabled={!recaptchaToken || enviando}>
              {enviando ? 'Enviando…' : 'Enviar instrucciones'}
            </Button>
          </form>
        )}

        <p className="texto-enlace">
          <button type="button" onClick={() => navegar('/login')}>
            Volver a iniciar sesión
          </button>
        </p>
      </section>
    </main>
  )
}
