import type { SolicitudAdopcion } from './adoption-context'

// Genera una constancia informativa cuando el albergue confirma la adopción presencial.
export async function generateAdoptionCertificate(solicitud: SolicitudAdopcion) {
  // La biblioteca se carga solo cuando alguien solicita descargar un PDF.
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const pageWidth = pdf.internal.pageSize.getWidth()
  const margin = 20
  const contentWidth = pageWidth - margin * 2
  const fechaSolicitud = new Date(solicitud.fecha).toLocaleDateString('es-BO', {
    dateStyle: 'long',
  })
  const fechaAdopcion = solicitud.fechaAdopcion
    ? new Date(solicitud.fechaAdopcion).toLocaleDateString('es-BO', {
        dateStyle: 'long',
      })
    : 'No registrada'

  pdf.setFillColor(32, 77, 56)
  pdf.rect(0, 0, pageWidth, 42, 'F')
  pdf.setTextColor(255, 253, 248)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(20)
  pdf.text('Peluchin', margin, 19)
  pdf.setFontSize(11)
  pdf.setFont('helvetica', 'normal')
  pdf.text('Constancia informativa de adopcion', margin, 30)

  pdf.setTextColor(38, 54, 45)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(15)
  pdf.text('Registro de adopcion confirmada', margin, 60)

  pdf.setDrawColor(203, 111, 76)
  pdf.setLineWidth(0.8)
  pdf.line(margin, 67, pageWidth - margin, 67)

  const rows: Array<[string, string]> = [
    ['Codigo de solicitud', solicitud.id],
    ['Mascota', solicitud.animalNombre],
    ['Adoptante', solicitud.usuarioNombre],
    ['Correo de contacto', solicitud.usuarioEmail],
    ['Telefono de contacto', solicitud.telefono],
    ['Solicitud recibida', fechaSolicitud],
    ['Adopcion confirmada', fechaAdopcion],
    ['Autorizado por', solicitud.autorizadoPor || 'Administracion del albergue'],
    [
      'Verificacion y compromiso',
      solicitud.verificacionCI && solicitud.compromisoFisicoFirmado
        ? 'CI verificado presencialmente y compromiso Ley 700 firmado'
        : 'Confirmacion presencial registrada',
    ],
    ['Estado', 'Adoptada'],
  ]

  let y = 82
  for (const [label, value] of rows) {
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(10)
    pdf.setTextColor(92, 105, 96)
    pdf.text(label, margin, y)

    pdf.setFont('helvetica', 'normal')
    pdf.setTextColor(38, 54, 45)
    const wrappedValue = pdf.splitTextToSize(value, contentWidth - 48)
    pdf.text(wrappedValue, margin + 48, y)
    y += Math.max(12, wrappedValue.length * 5 + 5)
  }

  pdf.setDrawColor(220, 226, 217)
  pdf.line(margin, y + 2, pageWidth - margin, y + 2)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9)
  pdf.setTextColor(92, 105, 96)
  const note =
    'Documento informativo generado por el sistema del albergue. Registra una adopcion confirmada presencialmente y no reemplaza el acuerdo firmado entre las partes.'
  pdf.text(pdf.splitTextToSize(note, contentWidth), margin, y + 12)

  pdf.setFontSize(8)
  pdf.text('Peluchin - Registro del albergue', margin, 285)
  pdf.save(`constancia-adopcion-${solicitud.id}.pdf`)
}
