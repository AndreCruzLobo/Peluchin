export type NivelFortaleza = 'Débil' | 'Intermedia' | 'Fuerte'

export interface EvaluacionContrasena {
  nivel: NivelFortaleza
  longitudMinima: boolean
  tieneMinuscula: boolean
  tieneMayuscula: boolean
  tieneNumero: boolean
  tieneSimbolo: boolean
}

// Evalúa longitud y variedad de caracteres para reutilizar la misma regla en registro y backend.
export function evaluarContrasena(password: string): EvaluacionContrasena {
  const longitudMinima = password.length >= 8
  const tieneMinuscula = /[a-z]/.test(password)
  const tieneMayuscula = /[A-Z]/.test(password)
  const tieneNumero = /[0-9]/.test(password)
  const tieneSimbolo = /[^A-Za-z0-9]/.test(password)

  const tiposCumplidos = [
    tieneMinuscula,
    tieneMayuscula,
    tieneNumero,
    tieneSimbolo,
  ].filter(Boolean).length

  let nivel: NivelFortaleza = 'Débil'
  if ((longitudMinima && tiposCumplidos === 4) || (password.length >= 10 && tiposCumplidos >= 3)) {
    nivel = 'Fuerte'
  } else if (password.length >= 6 && tiposCumplidos >= 2) {
    nivel = 'Intermedia'
  }

  return {
    nivel,
    longitudMinima,
    tieneMinuscula,
    tieneMayuscula,
    tieneNumero,
    tieneSimbolo,
  }
}
