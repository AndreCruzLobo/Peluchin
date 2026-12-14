import { useAnimals } from '../animals/useAnimals'
import AnimalGrid from '../components/AnimalGrid'
import Button from '../components/Button'
import Hero from '../components/Hero'
import Section from '../components/Section'

interface PropsHome {
  navegar: (ruta: string) => void
}

export default function Home({ navegar }: PropsHome) {
  const { animals, isLoading, loadError } = useAnimals()
  // La portada reutiliza el catálogo, conserva solo activos y disponibles y limita la selección a tres.
  const animalesDestacados = animals
    .filter((animal) => animal.activo && animal.estado === 'Disponible')
    .slice(0, 3)
  return (
    <main>
      <Hero navegar={navegar} />

      <Section
        etiqueta="Adopción responsable"
        titulo="Ellos esperan una segunda oportunidad"
        texto="Conoce a algunos de los amigos que hoy necesitan una familia para siempre."
      >
        {isLoading && <p role="status">Cargando catálogo…</p>}
        {loadError && <p className="mensaje-error" role="alert">{loadError}</p>}
        <AnimalGrid //preg 1 aca se activa el prop
          animales={animalesDestacados}
          abrirDetalle={(id) => navegar(`/animal/${id}`)}  
          // ANTES: AnimalGrid recibía solo animales y abrirDetalle.
          // DESPUÉS: Home identifica estas tarjetas como destacadas.
          destacado
        />
        <div className="centrar">
          <Button variante="secundario" onClick={() => navegar('/adopta')}>
            Conocer a todos
          </Button>
        </div>
      </Section>

      <Section
        id="ayudar"
        etiqueta="Súmate a la causa"
        titulo="Hay muchas formas de ayudar"
        texto="Un gesto pequeño puede hacer una gran diferencia en la vida de un animal."
      >
        <div className="opciones-ayuda">
          <article>
            <span>🏠</span>
            <h3>Adoptar</h3>
            <p>Abre tu hogar y transforma una vida para siempre.</p>
            <Button variante="texto" onClick={() => navegar('/adopta')}>Ver animales</Button>
          </article>
          <article>
            <span>♡</span>
            <h3>Donar</h3>
            <p>Tu apoyo ayuda con alimento, salud y refugio.</p>
            <Button variante="texto" onClick={() => navegar('/donaciones')}>Registrar apoyo</Button>
          </article>
          <article>
            <span>✋</span>
            <h3>Ser voluntario</h3>
            <p>Regala tu tiempo y cariño a nuestros peluditos.</p>
            <Button variante="texto" onClick={() => navegar('/voluntariado')}>Postular</Button>
          </article>
          <article>
            <span>↗</span>
            <h3>Compartir</h3>
            <p>Ayúdanos a encontrar la familia ideal para cada uno.</p>
          </article>
        </div>
      </Section>

      <Section
        id="nosotros"
        tono="verde"
        etiqueta="Nuestra historia"
        titulo="Protegemos vidas, construimos hogares"
        texto={
          'Peluchín es una propuesta de albergue comprometida con el bienestar animal en La Paz. ' +
          'Creemos que la adopción responsable no termina al entregar una mascota: comienza allí.'
        }
      >
        <div className="cifras">
          <div>
            <strong>+120</strong>
            <span>animales atendidos</span>
          </div>
          <div>
            <strong>+80</strong>
            <span>familias felices</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>compromiso y cariño</span>
          </div>
        </div>
      </Section>

      <Section
        id="contacto"
        etiqueta="Estamos cerca"
        titulo="¿Quieres conversar con nosotros?"
        texto="Escríbenos para conocer más sobre adopción, voluntariado o cómo colaborar con Peluchín."
      >
        <div className="contacto">
          <div>
            <span>✉</span>
            <div>
              <strong>Correo electrónico</strong>
              <p>info@peluchin.bo</p>
            </div>
          </div>
          <div>
            <span>⌖</span>
            <div>
              <strong>Visítanos</strong>
              <p>La Paz, Bolivia</p>
            </div>
          </div>
          <div>
            <span>☎</span>
            <div>
              <strong>Llámanos</strong>
              <p>+591 700 00000</p>
            </div>
          </div>
        </div>
      </Section>

      <section className="cta-final">
        <div className="contenedor">
          <p>Una decisión puede cambiarlo todo</p>
          <h2>Tal vez tú seas el hogar que están esperando.</h2>
          <Button onClick={() => navegar('/adopta')}>
            Ver animales en adopción
          </Button>
        </div>
      </section>
    </main>
  )
}
