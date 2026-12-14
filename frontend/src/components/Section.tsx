import type { ReactNode } from 'react'

interface PropsSeccion {
  id?: string
  etiqueta?: string
  titulo: string
  texto?: string
  children: ReactNode
  tono?: 'claro' | 'verde'
}

export default function Section({ id, etiqueta, titulo, texto, children, tono = 'claro' }: PropsSeccion) {
  // children permite insertar una grilla, cifras o contacto sin duplicar la estructura.
  return (
    <section id={id} className={`seccion seccion-${tono}`}>
      <div className="contenedor">
        {/* Home reutiliza esta estructura para sus distintas secciones. */}
        <div className="encabezado-seccion">
          {etiqueta && <span className="etiqueta">{etiqueta}</span>}
          <h2>{titulo}</h2>
          {texto && <p>{texto}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}
