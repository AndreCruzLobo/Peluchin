import type { Animal } from '../types/Animal'
import Button from './Button'

interface PropsTarjeta {
  // El padre conserva los datos; la tarjeta solo los presenta y notifica el clic.
  animal: Animal
  abrirDetalle: (id: number) => void
  /* PREGUNTA 1 - ANTES: solo existían animal y abrirDetalle. La tarjeta no
   * podía recibir una instrucción para marcarse como destacada.
   * DESPUÉS: destacado es opcional, por lo que conserva los usos anteriores. */
  destacado?: boolean
}

/* ANTES: la función recibía únicamente animal y abrirDetalle.
 * DESPUÉS: recibe destacado y usa false si el padre no lo envía. */
export default function AnimalCard({ animal, abrirDetalle, destacado = false }: PropsTarjeta) {
  // AnimalGrid entrega el animal y la función que abre su detalle.
  // El estado se transforma en una clase CSS para reutilizar los estilos por estado.
  const claseEstado = `estado estado-${animal.estado.toLowerCase().replace(' ', '-')}`

  return (
    <article className="tarjeta-animal">
      <div className="imagen-animal">
        <img
          src={animal.imagen}
          alt={`${animal.nombre}, ${animal.especie} en adopción`}
        />
        <span className={claseEstado}>{animal.estado}</span>

        {/* DESPUÉS: si destacado es true, React pinta esta insignia; si es
          false, no crea este elemento en el HTML. */}
        {destacado && (
          <span style={{ position: 'absolute', top: 12, left: 12, background: '#d97706', color: '#fff', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: 'bold' }}>
            ⭐ Destacado
          </span>
        )}
      </div>

      <div className="contenido-tarjeta">
        <div className="nombre-animal">
          <h3>{animal.nombre}</h3>
          <span>{animal.sexo === 'Hembra' ? '♀' : '♂'}</span>
        </div>
        <p>
          {animal.especie} · {animal.edad}
        </p>

        <div className="pie-tarjeta">
          <span>⌖ {animal.ubicacion}</span>
          <Button variante="texto" onClick={() => abrirDetalle(animal.id)}>
            Ver detalles →
          </Button>
        </div>
      </div>
    </article>
  )
}
