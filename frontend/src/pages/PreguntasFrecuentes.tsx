import Button from '../components/Button'

interface PropsFAQ {
  navegar: (ruta: string) => void
}

export default function PreguntasFrecuentes({ navegar }: PropsFAQ) {
  return (
    <main className="pagina">
      <div className="contenedor">
        <div className="encabezado-pagina">
          <span className="etiqueta">Ayuda</span>
          <h1>Preguntas frecuentes</h1>
          <p>Todo lo que necesitas saber antes de adoptar.</p>
        </div>

        <div style={{ maxWidth: '650px', margin: '2rem auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <details style={{ background: '#fff', padding: '1rem', borderRadius: '8px' }}>
            <summary style={{ fontWeight: 'bold', cursor: 'pointer' }}>
              ¿Cuáles son los requisitos para adoptar?
            </summary>
            <p style={{ marginTop: '0.5rem', color: '#555' }}>
              Ser mayor de 18 años, presentar carnet de identidad y contar con
              espacio adecuado.
            </p>
          </details>

          <details style={{ background: '#fff', padding: '1rem', borderRadius: '8px' }}>
            <summary style={{ fontWeight: 'bold', cursor: 'pointer' }}>
              ¿La adopción tiene algún costo?
            </summary>
            <p style={{ marginTop: '0.5rem', color: '#555' }}>
              No. Las adopciones en Peluchín son 100% gratuitas y de corazón.
            </p>
          </details>
        </div>

        <div className="centrar">
          <Button onClick={() => navegar('/adopta')}>
            Ver animales disponibles
          </Button>
        </div>
      </div>
    </main>
  )
}
