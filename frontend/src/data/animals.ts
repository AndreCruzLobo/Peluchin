import type { Animal } from '../types/Animal'

// Imágenes de demostración: podrán reemplazarse por imágenes reales del albergue.
// La anotación Animal[] hace que TypeScript valide todos los registros del catálogo.
// Al estar exportado, cualquier pantalla puede consumir el mismo origen de datos.
export const animales: Animal[] = [
  {
    id: 1,
    nombre: 'Luna',
    especie: 'Perro',
    edad: '2 años',
    sexo: 'Hembra',
    descripcion:
      'Luna es dulce, curiosa y disfruta los paseos tranquilos. Busca una familia paciente que le regale mucho cariño.',
    imagen:
      'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=80',
    estado: 'Disponible',
    ubicacion: 'La Paz',
    activo: true,
  },
  {
    id: 2,
    nombre: 'Max',
    especie: 'Perro',
    edad: '3 años',
    sexo: 'Macho',
    descripcion:
      'Max es un compañero noble, juguetón y muy sociable. Le encantará acompañarte en cada aventura.',
    imagen:
      'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=900&q=80',
    estado: 'Disponible',
    ubicacion: 'La Paz',
    activo: true,
  },
  {
    id: 3,
    nombre: 'Milo',
    especie: 'Gato',
    edad: '1 año',
    sexo: 'Macho',
    descripcion:
      'Milo es un gato observador y afectuoso cuando toma confianza. Ideal para un hogar tranquilo.',
    imagen:
      'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&w=900&q=80',
    estado: 'Disponible',
    ubicacion: 'La Paz',
    activo: true,
  },
  {
    id: 4,
    nombre: 'Nala',
    especie: 'Gato',
    edad: '2 años',
    sexo: 'Hembra',
    descripcion:
      'Nala tiene una personalidad serena y un corazón enorme. Está lista para comenzar una nueva historia.',
    imagen:
      'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&w=900&q=80',
    estado: 'Disponible',
    ubicacion: 'La Paz',
    activo: true,
  },
  {
    id: 5,
    nombre: 'Toby',
    especie: 'Perro',
    edad: '4 años',
    sexo: 'Macho',
    descripcion:
      'Toby es tranquilo, leal y se lleva muy bien con personas de todas las edades.',
    imagen:
      'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=900&q=80',
    estado: 'En proceso',
    ubicacion: 'La Paz',
    activo: true,
  },
  {
    id: 6,
    nombre: 'Canela',
    especie: 'Perro',
    edad: '1 año',
    sexo: 'Hembra',
    descripcion:
      'Canela es energía, ternura y alegría. Necesita una familia activa que quiera verla crecer.',
    imagen:
      'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=900&q=80',
    estado: 'Disponible',
    ubicacion: 'La Paz',
    activo: true,
  },
  {
    id: 7,
    nombre: 'Bruno',
    especie: 'Perro',
    edad: '5 años',
    sexo: 'Macho',
    descripcion:
      'Bruno es un perro noble y protector. Su mayor deseo es volver a sentir el calor de un hogar.',
    imagen:
      'https://images.unsplash.com/photo-1558788353-f76d92427f16?auto=format&fit=crop&w=900&q=80',
    estado: 'Disponible',
    ubicacion: 'La Paz',
    activo: true,
  },
  {
    id: 8,
    nombre: 'Kira',
    especie: 'Gato',
    edad: '8 meses',
    sexo: 'Hembra',
    descripcion:
      'Kira es pequeña, curiosa y muy juguetona. Está aprendiendo a confiar y a recibir mimos.',
    imagen:
      'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80',
    estado: 'Adoptado',
    ubicacion: 'La Paz',
    activo: true,
  },
]
