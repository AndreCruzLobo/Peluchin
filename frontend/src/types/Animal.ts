// Los valores permitidos aquí se reutilizan en filtros, tarjetas y administración.
export type EstadoAnimal =
  | 'Disponible'
  | 'En proceso'
  | 'Adoptado'

export interface Animal {
  // El contrato obliga a que tarjetas, formularios y páginas compartan la misma forma.
  id: number
  nombre: string
  especie: 'Perro' | 'Gato'
  edad: string
  sexo: 'Macho' | 'Hembra'
  descripcion: string
  imagen: string
  estado: EstadoAnimal
  ubicacion: string
  // Eliminación lógica: false oculta el registro del catálogo público sin perder su historial.
  activo: boolean
}
