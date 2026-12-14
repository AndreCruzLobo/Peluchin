interface PropsFooter {
  navegar: (ruta: string) => void
}

export default function Footer({ navegar }: PropsFooter) {
  // El pie reutiliza la misma función de navegación que Header para mantener una sola ruta.
  return (
    <footer className="pie-pagina">
      <div className="contenedor contenido-pie">
        <div>
          <a
            className="marca marca-pie"
            href="#/inicio"
            onClick={(evento) => {
              evento.preventDefault()
              navegar('/inicio')
            }}
          >
            <span>♥</span> Peluchín
          </a>
          <p>
            Un albergue que cree en las segundas oportunidades y en los
            hogares llenos de amor.
          </p>
        </div>

        <div>
          <h3>Explora</h3>
          <button onClick={() => navegar('/inicio')}>Inicio</button>
          <button onClick={() => navegar('/adopta')}>Adopta</button>
          <button onClick={() => navegar('/voluntariado')}>Voluntariado</button>
          <button onClick={() => navegar('/donaciones')}>Donaciones</button>
          <button onClick={() => navegar('/mis-solicitudes')}>
            Mis solicitudes
          </button>
            {/*preg 5 - antes: no había enlace FAQ.
              despues: el click cambia el hash a #/faq y App monta la vista. */}
          <button onClick={() => navegar('/faq')}>Preguntas frecuentes</button>
        </div>

        <div>
          <h3>Contacto</h3>
          <p>La Paz, Bolivia</p>
          <p>info@peluchin.bo</p>
          <p>+591 700 00000</p>
        </div>
      </div>

      <div className="derechos">
        © 2026 Peluchín · Albergue de Mascotas · Proyecto académico
      </div>
    </footer>
  )
}
