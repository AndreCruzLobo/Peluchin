import Button from './Button'

interface PropsHero {
  navegar: (ruta: string) => void
}

export default function Hero({ navegar }: PropsHero) {
  // Hero recibe la navegación desde App para mantener los botones desacoplados del router.
  return (
    <section className="hero-principal">
      <div className="contenedor hero-contenido">
        <div className="texto-hero">
          <span className="etiqueta">Albergue de mascotas · La Paz</span>
          <h1>Un hogar cambia una vida.</h1>
          <p>
            Cada patita tiene una historia. Hoy puedes ser parte de un nuevo
            comienzo, lleno de cuidado y compañía.
          </p>
          <div className="acciones-hero">
            <Button onClick={() => navegar('/adopta')}>Ver animales</Button>
            <Button
              variante="secundario"
              onClick={() =>
                document
                  .getElementById('ayudar')
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
            >
              Quiero ayudar
            </Button>
          </div>
          <div className="datos-hero">
            <span>
              <strong>+120</strong> vidas acompañadas
            </span>
            <span>
              <strong>8</strong> amigos esperando
            </span>
          </div>
        </div>

        <div className="imagen-hero">
          <img
            src="https://www.pupvine.com/wp-content/uploads/2022/12/apricot-pug-smiling.jpg.webp"
            alt="Perro de demostración esperando ser adoptado"
          />
          <div className="tarjeta-flotante">
            🐾{' '}
            <span>
              <strong>Adopta con amor</strong>
              <br />
              Cambia dos vidas a la vez
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
