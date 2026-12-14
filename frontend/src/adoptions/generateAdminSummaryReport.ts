import type { Animal } from '../types/Animal'
import type { SolicitudAdopcion } from './adoption-context'

export interface ResumenAdminPDF {
  responsable: string
  animals: Animal[]
  solicitudes: SolicitudAdopcion[]
  usuariosRegistrados: number
}

// Genera un reporte administrativo resumen en PDF con las métricas reales del albergue.
export async function generateAdminSummaryReport({
  responsable,
  animals,
  solicitudes,
  usuariosRegistrados,
}: ResumenAdminPDF) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const pageWidth = pdf.internal.pageSize.getWidth()
  const margin = 18
  const contentWidth = pageWidth - margin * 2

  const activos = animals.filter((animal) => animal.activo)
  const inactivos = animals.length - activos.length
  const disponibles = activos.filter((animal) => animal.estado === 'Disponible').length
  const enProceso = activos.filter((animal) => animal.estado === 'En proceso').length
  const adoptados = activos.filter((animal) => animal.estado === 'Adoptado').length

  const pendientes = solicitudes.filter((s) => s.estado === 'Pendiente').length
  const aprobadasVisita = solicitudes.filter((s) => s.estado === 'Aprobada para visita').length
  const noAprobadas = solicitudes.filter((s) => s.estado === 'No aprobada').length
  const adoptadas = solicitudes.filter((s) => s.estado === 'Adoptada')
  const cerradas = solicitudes.filter((s) => s.estado === 'Cerrada').length

  // Encabezado institucional
  pdf.setFillColor(32, 77, 56)
  pdf.rect(0, 0, pageWidth, 40, 'F')
  pdf.setTextColor(255, 253, 248)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(19)
  pdf.text('Peluchin - Reporte Administrativo', margin, 18)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.text(
    `Generado el ${new Date().toLocaleString('es-BO')} · Responsable: ${responsable}`,
    margin,
    29,
  )

  let y = 54
  const dibujarSeccion = (titulo: string) => {
    pdf.setTextColor(32, 77, 56)
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(13)
    pdf.text(titulo, margin, y)
    pdf.setDrawColor(203, 111, 76)
    pdf.setLineWidth(0.6)
    pdf.line(margin, y + 3, pageWidth - margin, y + 3)
    y += 11
  }

  const dibujarFila = (etiqueta: string, valor: string) => {
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(10)
    pdf.setTextColor(85, 98, 90)
    pdf.text(etiqueta, margin, y)
    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(38, 54, 45)
    pdf.text(valor, margin + 78, y)
    y += 7
  }

  dibujarSeccion('1. Resumen general del albergue')
  dibujarFila('Animales activos en catalogo', String(activos.length))
  dibujarFila('Animales disponibles', String(disponibles))
  dibujarFila('Animales en proceso', String(enProceso))
  dibujarFila('Animales adoptados', String(adoptados))
  dibujarFila('Registros desactivados (logico)', String(inactivos))
  dibujarFila('Usuarios registrados', String(usuariosRegistrados))

  y += 6
  dibujarSeccion('2. Estado de solicitudes de adopcion')
  dibujarFila('Total de solicitudes', String(solicitudes.length))
  dibujarFila('Pendientes de revision', String(pendientes))
  dibujarFila('Aprobadas para visita presencial', String(aprobadasVisita))
  dibujarFila('Adopciones confirmadas', String(adoptadas.length))
  dibujarFila('No aprobadas', String(noAprobadas))
  dibujarFila('Cerradas', String(cerradas))

  y += 6
  dibujarSeccion('3. Ultimas adopciones confirmadas')
  if (!adoptadas.length) {
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    pdf.setTextColor(92, 105, 96)
    pdf.text('No hay adopciones confirmadas registradas hasta el momento.', margin, y)
    y += 8
  } else {
    for (const solicitud of adoptadas.slice(0, 8)) {
      if (y > 265) {
        pdf.addPage()
        y = 22
      }
      const fecha = solicitud.fechaAdopcion
        ? new Date(solicitud.fechaAdopcion).toLocaleDateString('es-BO')
        : 'Sin fecha'
      const linea = `${solicitud.animalNombre} - Adoptante: ${solicitud.usuarioNombre} (${fecha})`
      const lineasEnvueltas = pdf.splitTextToSize(linea, contentWidth)
      pdf.setFont('helvetica', 'normal')
      pdf.setFontSize(10)
      pdf.setTextColor(38, 54, 45)
      pdf.text(lineasEnvueltas, margin, y)
      y += lineasEnvueltas.length * 5 + 3
    }
  }

  pdf.setFontSize(8)
  pdf.setTextColor(92, 105, 96)
  pdf.text(
    'Peluchin (La Paz, Bolivia) - Reporte interno de gestion y adopcion responsable.',
    margin,
    285,
  )
  pdf.save(`reporte-peluchin-${new Date().toISOString().slice(0, 10)}.pdf`)
}
