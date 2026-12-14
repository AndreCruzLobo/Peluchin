import { useState } from 'react'
import Button from './Button'
import { useAuth } from '../auth/useAuth'

interface PropsHeader {
  ruta: string
  navegar: (ruta: string) => void
}

export default function Header({ ruta, navegar }: PropsHeader) {
  const { user, logout } = useAuth()
  // Guarda la ruta donde se abrió el menú para que se cierre automáticamente al navegar.
  const [rutaMenuAbierto, setRutaMenuAbierto] = useState<string | null>(null)
  const menuAbierto = rutaMenuAbierto === ruta
  const [errorCierreSesion, setErrorCierreSesion] = useState('')

  // Primero vuelve a Home; después espera a que el DOM exista para desplazar la sección.
  const irASeccion = (id: string) => {
    navegar('/inicio')
    window.setTimeout(
      () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }),
      50,
    )
    setRutaMenuAbierto(null)
  }

  // Centraliza la navegación del encabezado y cierra el menú al cambiar de página.
  const ir = (destino: string) => {
    navegar(destino)
    setRutaMenuAbierto(null)
  }

  const cerrarSesion = async () => {
    try {
      await logout()
    } catch (cause) {
      setErrorCierreSesion(
        cause instanceof Error
          ? cause.message
          : 'No se pudo registrar la salida en el servidor.',
      )
    }
    ir('/inicio')
  }

  return (
    <header className={user?.role === 'admin' ? 'header header-admin' : 'header'}>
      <div className="contenedor barra-navegacion">
        <a
          className="marca"
          href="#/inicio"
          onClick={(evento) => {
            evento.preventDefault()
            ir('/inicio')
          }}
        >
          <span>♥</span> Peluchín
        </a>

        <button
          className="boton-menu"
          type="button"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          aria-controls="navegacion-principal"
          onClick={() => setRutaMenuAbierto(menuAbierto ? null : ruta)}
        >
          ☰
        </button>

        <nav
          id="navegacion-principal"
          className={menuAbierto ? 'menu menu-abierto' : 'menu'}
        >
          {user?.role === 'admin' ? (
            <>
              <a href="#/admin" onClick={(evento) => { evento.preventDefault(); ir('/admin') }}>Dashboard</a>
              <a href="#/admin/animales" onClick={(evento) => { evento.preventDefault(); ir('/admin/animales') }}>Animales</a>
              <a href="#/admin/solicitudes" onClick={(evento) => { evento.preventDefault(); ir('/admin/solicitudes') }}>Solicitudes</a>
              <a href="#/admin/accesos" onClick={(evento) => { evento.preventDefault(); ir('/admin/accesos') }}>Registro de accesos</a>
              <a href="#/inicio" onClick={(evento) => { evento.preventDefault(); ir('/inicio') }}>Ver sitio público</a>
              <a href="#/perfil" onClick={(evento) => { evento.preventDefault(); ir('/perfil') }}>Perfil</a>
              <button type="button" onClick={cerrarSesion}>Cerrar sesión</button>
            </>
          ) : (
            <>
          <a
            href="#/inicio"
            onClick={(evento) => {
              evento.preventDefault()
              ir('/inicio')
            }}
          >
            Inicio
          </a>
          <a
            href="#/adopta"
            onClick={(evento) => {
              evento.preventDefault()
              ir('/adopta')
            }}
          >
            Adopta
          </a>
          <a href="#/voluntariado" onClick={(evento) => { evento.preventDefault(); ir('/voluntariado') }}>
            Voluntariado
          </a>
          <a href="#/donaciones" onClick={(evento) => { evento.preventDefault(); ir('/donaciones') }}>
            Donar
          </a>
          <a
            href="#/inicio"
            onClick={(evento) => {
              evento.preventDefault()
              irASeccion('ayudar')
            }}
          >
            Cómo ayudar
          </a>
          <a
            href="#/inicio"
            onClick={(evento) => {
              evento.preventDefault()
              irASeccion('nosotros')
            }}
          >
            Nosotros
          </a>
          <a
            href="#/inicio"
            onClick={(evento) => {
              evento.preventDefault()
              irASeccion('contacto')
            }}
          >
            Contacto
          </a>
          {user ? (
            <>
              <a href="#/mis-solicitudes" onClick={(evento) => { evento.preventDefault(); ir('/mis-solicitudes') }}>Mis solicitudes</a>
              <a href="#/perfil" onClick={(evento) => { evento.preventDefault(); ir('/perfil') }}>Perfil</a>
              <button type="button" onClick={cerrarSesion}>Cerrar sesión</button>
            </>
          ) : (
            <a className="ingresar" href="#/login" onClick={(evento) => { evento.preventDefault(); ir('/login') }}>
              Ingresar
            </a>
          )}
          <Button onClick={() => ir('/adopta')}>Quiero adoptar</Button>
            </>
          )}
          {errorCierreSesion && (
            <p className="mensaje-error mensaje-error-menu" role="alert">
              {errorCierreSesion}
            </p>
          )}
        </nav>
      </div>
    </header>
  )
}
