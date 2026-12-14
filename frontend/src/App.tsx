import { useEffect, useState } from 'react'
import Footer from './components/Footer'
import Header from './components/Header'
import Home from './pages/Home'
import Adopta from './pages/Adopta'
import AnimalDetail from './pages/AnimalDetail'
import Login from './pages/Login'
import Registro from './pages/Registro'
import SolicitudAdopcion from './pages/SolicitudAdopcion'
import MisSolicitudes from './pages/MisSolicitudes'
// preg 5 despues: importamos la vista que atenderá la nueva ruta /faq.
import PreguntasFrecuentes from './pages/PreguntasFrecuentes'
import Dashboard from './pages/admin/Dashboard'
import Animales from './pages/admin/Animales'
import AnimalForm from './pages/admin/AnimalForm'
import Solicitudes from './pages/admin/Solicitudes'
import AccessLogs from './pages/admin/AccessLogs'
import Profile from './pages/Profile'
import RecuperarContrasena from './pages/RecuperarContrasena'
import RestablecerContrasena from './pages/RestablecerContrasena'
import Voluntariado from './pages/Voluntariado'
import Donaciones from './pages/Donaciones'
import VoluntariadoAdmin from './pages/admin/VoluntariadoAdmin'
import DonacionesAdmin from './pages/admin/DonacionesAdmin'
import Inventario from './pages/admin/Inventario'
import { useAuth } from './auth/useAuth'

// Lee solo la parte posterior a #, por ejemplo #/animal/2 se convierte en /animal/2.
// Este hash permite cambiar de vista sin recargar el documento ni usar una librería de rutas.
const obtenerRuta = () =>
  window.location.hash.replace('#', '').split('?')[0] || '/inicio'

export default function App() {
  const { user, isReady } = useAuth()
  const [ruta, setRuta] = useState(obtenerRuta)

  // Escucha los cambios de navegación y actualiza la página que se muestra.
  useEffect(() => {
    const actualizarRuta = () => setRuta(obtenerRuta())
    window.addEventListener('hashchange', actualizarRuta)
    return () => window.removeEventListener('hashchange', actualizarRuta) //el evento hashchange actualiza el estado de la url a faq
  }, [])

  // Esta función se comparte con Header, Footer y las páginas para cambiar de vista.
  const navegar = (destino: string) => {
    window.location.hash = destino
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // El prefijo se usa para ocultar el Footer en todo el módulo administrativo.
  const esAdmin = ruta.startsWith('/admin') || (ruta === '/perfil' && user?.role === 'admin')
  const idAnimal = Number(ruta.split('/').at(-1))
  let pagina = <Home navegar={navegar} />

  // Cada condición traduce una URL en un componente. Las rutas dinámicas extraen el id
  // del último segmento y lo envían como prop a la vista correspondiente.
  if (ruta === '/adopta') pagina = <Adopta navegar={navegar} />
  if (ruta.startsWith('/animal/')) pagina = <AnimalDetail id={idAnimal} navegar={navegar} />
  if (ruta === '/login') pagina = <Login navegar={navegar} />
  if (ruta === '/registro') pagina = <Registro navegar={navegar} />
  if (ruta === '/recuperar-contrasena') {
    pagina = <RecuperarContrasena navegar={navegar} />
  }
  if (ruta === '/restablecer-contrasena') {
    const query = window.location.hash.split('?')[1] ?? ''
    const token = new URLSearchParams(query).get('token') ?? ''
    pagina = <RestablecerContrasena token={token} navegar={navegar} />
  }
  if (ruta.startsWith('/solicitud/')) pagina = <SolicitudAdopcion id={idAnimal} navegar={navegar} />
  if (ruta === '/mis-solicitudes') pagina = <MisSolicitudes navegar={navegar} />
  // antes: no existía una condición para /faq y la app mostraba Home por defecto.
  // preg 5 despues: cuando el hash es #/faq, se monta la página de preguntas frecuentes.
  if (ruta === '/faq') pagina = <PreguntasFrecuentes navegar={navegar} /> //aca cambiamos la url a faq 
  if (ruta === '/voluntariado') pagina = <Voluntariado navegar={navegar} />
  if (ruta === '/donaciones') pagina = <Donaciones navegar={navegar} />
  if (ruta === '/admin') pagina = <Dashboard navegar={navegar} />
  if (ruta === '/admin/animales') pagina = <Animales navegar={navegar} />
  if (ruta === '/admin/animal-form') pagina = <AnimalForm key="nuevo" navegar={navegar} />
  if (ruta.startsWith('/admin/animal-form/')) pagina = <AnimalForm key={idAnimal} navegar={navegar} id={idAnimal} />
  if (ruta === '/admin/solicitudes') pagina = <Solicitudes />
  if (ruta === '/admin/accesos') pagina = <AccessLogs />
  if (ruta === '/admin/voluntariado') pagina = <VoluntariadoAdmin />
  if (ruta === '/admin/donaciones') pagina = <DonacionesAdmin />
  if (ruta === '/admin/inventario') pagina = <Inventario />
  if (ruta === '/perfil') pagina = <Profile navegar={navegar} />

  // Las rutas privadas muestran Login y conservan el destino tras iniciar sesión.
  const esRutaAdmin = ruta.startsWith('/admin')
  const requiereSesion =
    esRutaAdmin ||
    ruta === '/perfil' ||
    ruta === '/mis-solicitudes' ||
    ruta.startsWith('/solicitud/')
  if (esRutaAdmin && user?.role !== 'admin') {
    pagina = <Login navegar={navegar} destinoTrasLogin={ruta} />
  } else if (requiereSesion && !user) {
    pagina = <Login navegar={navegar} destinoTrasLogin={ruta} />
  }
  /* preg 3 antes: {!esAdmin && <Footer navegar={navegar} />} en ves de pieDePagina
   * Si !esAdmin era true se mostraba el Footer; si era false no se mostraba.
   * despues: el ternario expresa ambas ramas: Footer o null. */
  const pieDePagina = !esAdmin ? <Footer navegar={navegar} /> : null
  if (!isReady) {
    return (
      <>
        <Header ruta={ruta} navegar={navegar} />
        <main className="pagina estado-vacio" role="status">
          Verificando sesión…
        </main>
      </>
    )
  }

  return (
    <>
      <Header ruta={ruta} navegar={navegar} />
      {pagina}

      {pieDePagina}
    </>
  )
}
