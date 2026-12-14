import { useState, type FormEvent } from 'react'
import Button from '../components/Button'
import GoogleRecaptcha from '../auth/GoogleRecaptcha'
import { useAuth } from '../auth/useAuth'
import { evaluarContrasena } from '../auth/passwordStrength'

interface PropsRegistro {
  navegar: (ruta: string) => void
}

export default function Registro({ navegar }: PropsRegistro) {
  const { register } = useAuth()
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [email, setEmail] = useState('')
  // El valor controlado permite recalcular la fortaleza mientras la persona escribe.
  const [contrasena, setContrasena] = useState('')
  /* preg2 - ANTES: no existían telefono, setTelefono ni un input de
   * teléfono. El navegador mostraba el formulario, pero React no guardaba
   * ese dato en su estado. DESPUÉS: este estado conserva su valor actual. */
  const [telefono, setTelefono] = useState('') //
  const [confirmarContrasena, setConfirmarContrasena] = useState('')
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null)
  const [captchaResetKey, setCaptchaResetKey] = useState(0)
  const [enviado, setEnviado] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const evaluacion = evaluarContrasena(contrasena)
  const fortaleza = evaluacion.nivel

  // Valida campos básicos y evita registrar contraseñas débiles antes de enviar.
  const manejarEnvio = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()

    const nombreLimpio = nombre.trim()
    const apellidoLimpio = apellido.trim()
    const telefonoLimpio = telefono.trim()

    if (nombreLimpio.length < 2 || apellidoLimpio.length < 2) {
      setError('Ingresa tu nombre y apellido completos.')
      return
    }

    if (telefonoLimpio.replace(/\D/g, '').length < 7) {
      setError('Ingresa un número de teléfono válido de al menos 7 dígitos.')
      return
    }

    if (fortaleza === 'Débil') {
      setError(
        'La contraseña es débil. Usa al menos 6 caracteres combinando mayúsculas, minúsculas, números o símbolos.',
      )
      return
    }

    if (contrasena !== confirmarContrasena) {
      setError('Las contraseñas no coinciden.')
      return
    }

    if (!recaptchaToken) {
      setError('Completa la verificación reCAPTCHA antes de crear tu cuenta.')
      return
    }

    setEnviando(true)
    try {
      await register({
        nombre: nombreLimpio,
        apellido: apellidoLimpio,
        email,
        telefono: telefonoLimpio,
        password: contrasena,
        recaptchaToken,
      })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo crear la cuenta.')
      setRecaptchaToken(null)
      setCaptchaResetKey((actual) => actual + 1)
      return
    } finally {
      setEnviando(false)
    }

    setError('')
    setEnviado(true)
  }

  return (
    <main className="pagina pagina-acceso">
      <div className="tarjeta-acceso">
        <span className="simbolo-acceso">♥</span>
        <span className="etiqueta">Comienza una historia</span>
        <h1>Crea tu cuenta</h1>
        <p>Guarda tus solicitudes y acompaña cada paso del proceso.</p>

        {/*
          PREGUNTA 3 - ANTES:
          {enviado && <p className="mensaje-exito">...</p>}
          El mensaje aparecía únicamente cuando enviado era true.
          DESPUÉS: el ternario mantiene esa interacción visible y expresa
          también el caso contrario con null. Al enviar, setEnviado(true)
          provoca que React cambie inmediatamente la pantalla.
        */}
        {enviado ? (
          <div className="mensaje-exito" role="status">
            Cuenta creada y sesión iniciada.
            <Button variante="texto" onClick={() => navegar('/inicio')}>
              Continuar
            </Button>
          </div>
        ) : null}
        {error && <p className="mensaje-error" role="alert">{error}</p>}
        
        <form className="formulario" onSubmit={manejarEnvio}>
          <div className="fila-formulario">
            <label>
              Nombre
              <input value={nombre} onChange={(evento) => setNombre(evento.target.value)} required />
            </label>
            <label>
              Apellido
              <input value={apellido} onChange={(evento) => setApellido(evento.target.value)} required />
            </label>
          </div>
          <label>
            Correo electrónico
            <input type="email" value={email} onChange={(evento) => setEmail(evento.target.value)} required />
          </label>

          {/* despues: value lee el estado y onChange lo actualiza en cada tecla. // */}
          <label>
            Teléfono de contacto
            <input
              type="tel"
              placeholder="+591 70000000"
              value={telefono}
              onChange={(evento) => setTelefono(evento.target.value)}
              required
            />
          </label>

          
          <label>
            Contraseña
            <input
              type="password"
              value={contrasena}
              onChange={(evento) => setContrasena(evento.target.value)}
              required
            />
          </label>
          <div className="fortaleza">
            <span>
              Fortaleza: <strong>{fortaleza}</strong>
            </span>
            <i className={`barra-fortaleza ${fortaleza.toLowerCase()}`} />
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
              value={confirmarContrasena}
              onChange={(evento) => setConfirmarContrasena(evento.target.value)}
              required
            />
          </label>
          <GoogleRecaptcha
            resetKey={captchaResetKey}
            onTokenChange={setRecaptchaToken}
          />
          <Button type="submit" disabled={!recaptchaToken || enviando}>
            {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
          </Button>
        </form>

        <p className="texto-enlace">
          ¿Ya tienes una cuenta?{' '}
          <button onClick={() => navegar('/login')}>Inicia sesión</button>
        </p>
      </div>
    </main>
  )
}
