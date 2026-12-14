import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import { useAuth } from '../auth/useAuth'
import GoogleRecaptcha from '../auth/GoogleRecaptcha'

interface PropsLogin {
  navegar: (ruta: string) => void
  destinoTrasLogin?: string
}

export default function Login({ navegar, destinoTrasLogin }: PropsLogin) {
  const { login } = useAuth()
  const [identificador, setIdentificador] = useState('')
  const [contrasena, setContrasena] = useState('')
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null)
  const [captchaResetKey, setCaptchaResetKey] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const manejarEnvio = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (!recaptchaToken) {
      setError('Completa la verificación reCAPTCHA antes de iniciar sesión.')
      return
    }

    setEnviando(true)
    setError('')
    try {
      const resultado = await login(identificador, contrasena, recaptchaToken)
      const destinoValido =
        destinoTrasLogin &&
        !(destinoTrasLogin.startsWith('/admin') && resultado.role !== 'admin')
      navegar(
        destinoValido
          ? destinoTrasLogin
          : resultado.role === 'admin'
            ? '/admin'
            : '/inicio',
      )
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo iniciar sesión.')
      setRecaptchaToken(null)
      setCaptchaResetKey((actual) => actual + 1)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="pagina pagina-acceso">
      <div className="tarjeta-acceso">
        <span className="simbolo-acceso">♥</span>
        <span className="etiqueta">Bienvenido de vuelta</span>
        <h1>Inicia sesión</h1>
        <p>Accede para continuar tu proceso de adopción.</p>

        {error && (
          <p className="mensaje-error" role="alert">
            {error}
            {' '}
            <button type="button" onClick={() => navegar('/registro')}>
              Crear cuenta
            </button>
          </p>
        )}

        <form className="formulario" onSubmit={manejarEnvio}>
          <label>
            Usuario o correo electrónico
            <input
              value={identificador}
              onChange={(evento) => setIdentificador(evento.target.value)}
              placeholder="tu@correo.com"
              autoComplete="username"
              required
            />
          </label>
          <label>
            Contraseña
            <input
              type="password"
              value={contrasena}
              onChange={(evento) => setContrasena(evento.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          <GoogleRecaptcha
            resetKey={captchaResetKey}
            onTokenChange={setRecaptchaToken}
          />
          <Button type="submit" disabled={!recaptchaToken || enviando}>
            {enviando ? 'Verificando…' : 'Iniciar sesión'}
          </Button>
        </form>

        <p className="texto-enlace">
          <button type="button" onClick={() => navegar('/recuperar-contrasena')}>
            ¿Olvidaste tu contraseña?
          </button>
        </p>
        <p className="texto-enlace">
          ¿No tienes una cuenta?{' '}
          <button onClick={() => navegar('/registro')}>Regístrate</button>
        </p>
      </div>
    </main>
  )
}
