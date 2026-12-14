import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';
import { PrismaClient } from '../generated/prisma/client.js';
import { Especie, EstadoAnimal, Role, Sexo } from '../generated/prisma/enums.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL no configurada para ejecutar el seed.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const adminPasswordHash = await bcrypt.hash('123456aA@', 10);
  const userPasswordHash = await bcrypt.hash('Peluchin123!', 10);

  await prisma.user.upsert({
    where: { email: 'admin@peluchin.bo' },
    update: {},
    create: {
      nombre: 'Andre',
      apellido: 'Administrador',
      email: 'admin@peluchin.bo',
      username: 'userAndre',
      telefono: '+591 70000000',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: 'usuario@peluchin.bo' },
    update: {},
    create: {
      nombre: 'Lucía',
      apellido: 'Mendoza',
      email: 'usuario@peluchin.bo',
      telefono: '+591 71234567',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });

  const existingAnimals = await prisma.animal.count();
  if (existingAnimals === 0) {
    await prisma.animal.createMany({
      data: [
        {
          nombre: 'Luna',
          especie: Especie.PERRO,
          edad: '2 años',
          sexo: Sexo.HEMBRA,
          descripcion:
            'Luna es dulce, curiosa y disfruta los paseos tranquilos. Busca una familia paciente que le regale mucho cariño.',
          imagen:
            'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.DISPONIBLE,
          ubicacion: 'La Paz',
          activo: true,
        },
        {
          nombre: 'Max',
          especie: Especie.PERRO,
          edad: '3 años',
          sexo: Sexo.MACHO,
          descripcion:
            'Max es un compañero noble, juguetón y muy sociable. Le encantará acompañarte en cada aventura.',
          imagen:
            'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.DISPONIBLE,
          ubicacion: 'La Paz',
          activo: true,
        },
        {
          nombre: 'Milo',
          especie: Especie.GATO,
          edad: '1 año',
          sexo: Sexo.MACHO,
          descripcion:
            'Milo es un gato observador y afectuoso cuando toma confianza. Ideal para un hogar tranquilo.',
          imagen:
            'https://images.unsplash.com/photo-1519052537078-e6302a4968d4?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.DISPONIBLE,
          ubicacion: 'La Paz',
          activo: true,
        },
        {
          nombre: 'Nala',
          especie: Especie.GATO,
          edad: '2 años',
          sexo: Sexo.HEMBRA,
          descripcion:
            'Nala tiene una personalidad serena y un corazón enorme. Está lista para comenzar una nueva historia.',
          imagen:
            'https://images.unsplash.com/photo-1495360010541-f48722b34f7d?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.DISPONIBLE,
          ubicacion: 'La Paz',
          activo: true,
        },
        {
          nombre: 'Toby',
          especie: Especie.PERRO,
          edad: '4 años',
          sexo: Sexo.MACHO,
          descripcion:
            'Toby es tranquilo, leal y se lleva muy bien con personas de todas las edades.',
          imagen:
            'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.EN_PROCESO,
          ubicacion: 'La Paz',
          activo: true,
        },
        {
          nombre: 'Canela',
          especie: Especie.PERRO,
          edad: '1 año',
          sexo: Sexo.HEMBRA,
          descripcion:
            'Canela es energía, ternura y alegría. Necesita una familia activa que quiera verla crecer.',
          imagen:
            'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.DISPONIBLE,
          ubicacion: 'La Paz',
          activo: true,
        },
        {
          nombre: 'Bruno',
          especie: Especie.PERRO,
          edad: '5 años',
          sexo: Sexo.MACHO,
          descripcion:
            'Bruno es un perro noble y protector. Su mayor deseo es volver a sentir el calor de un hogar.',
          imagen:
            'https://images.unsplash.com/photo-1558788353-f76d92427f16?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.DISPONIBLE,
          ubicacion: 'La Paz',
          activo: true,
        },
        {
          nombre: 'Kira',
          especie: Especie.GATO,
          edad: '8 meses',
          sexo: Sexo.HEMBRA,
          descripcion:
            'Kira es pequeña, curiosa y muy juguetona. Está aprendiendo a confiar y a recibir mimos.',
          imagen:
            'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=80',
          estado: EstadoAnimal.ADOPTADO,
          ubicacion: 'La Paz',
          activo: true,
        },
      ],
    });
  }

  console.log('Seed completado: usuarios y animales iniciales listos en PostgreSQL.');
}

main()
  .catch((error) => {
    console.error('Error ejecutando seed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
