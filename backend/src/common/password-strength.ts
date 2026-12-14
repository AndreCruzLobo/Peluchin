export type NivelFortaleza = 'Débil' | 'Intermedia' | 'Fuerte';

// Replica exactamente la evaluación del frontend para validar fortaleza en backend.
export function evaluarContrasena(password: string): NivelFortaleza {
  const longitudMinima = password.length >= 8;
  const tieneMinuscula = /[a-z]/.test(password);
  const tieneMayuscula = /[A-Z]/.test(password);
  const tieneNumero = /[0-9]/.test(password);
  const tieneSimbolo = /[^A-Za-z0-9]/.test(password);

  const tiposCumplidos = [
    tieneMinuscula,
    tieneMayuscula,
    tieneNumero,
    tieneSimbolo,
  ].filter(Boolean).length;

  if (
    (longitudMinima && tiposCumplidos === 4) ||
    (password.length >= 10 && tiposCumplidos >= 3)
  ) {
    return 'Fuerte';
  }
  if (password.length >= 6 && tiposCumplidos >= 2) {
    return 'Intermedia';
  }
  return 'Débil';
}
