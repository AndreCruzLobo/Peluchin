import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcryptjs';
import { evaluarContrasena } from '../common/password-strength.js';
import { PrismaClient } from '../generated/prisma/client.js';
import { Especie, EstadoAnimal, Role, Sexo } from '../generated/prisma/enums.js';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL no configurada para ejecutar bootstrap-admin.');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const skipIfUnconfigured = process.argv.includes('--if-configured');
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  const nombre = process.env.BOOTSTRAP_ADMIN_NOMBRE?.trim() || 'Administración';
  const apellido = process.env.BOOTSTRAP_ADMIN_APELLIDO?.trim() || 'Peluchín';
  const username = process.env.BOOTSTRAP_ADMIN_USERNAME?.trim().toLowerCase() || null;
  const telefono = process.env.BOOTSTRAP_ADMIN_TELEFONO?.trim() || '';

  if (!email || !password) {
    if (skipIfUnconfigured) {
      console.info(
        'BOOTSTRAP_ADMIN_EMAIL/PASSWORD no definidos; se omite el bootstrap inicial.',
      );
      return;
    }
    throw new Error(
      'Debes definir BOOTSTRAP_ADMIN_EMAIL y BOOTSTRAP_ADMIN_PASSWORD en el entorno.',
    );
  }
  if (evaluarContrasena(password) === 'Débil') {
    throw new Error(
      'BOOTSTRAP_ADMIN_PASSWORD es débil. Usa una contraseña intermedia o fuerte.',
    );
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.info('La cuenta administradora ya existe; no se modificaron sus datos.');
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        nombre,
        apellido,
        email,
        username,
        telefono,
        passwordHash,
        role: Role.ADMIN,
        activo: true,
      },
    });
    console.info('Cuenta administradora inicial creada correctamente.');
  }

  if (process.env.BOOTSTRAP_SEED_ANIMALS === 'true') {
    const count = await prisma.animal.count();
    if (count === 0) {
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
        ],
      });
      console.info('Catálogo inicial de animales cargado en la base vacía.');
    }
  }
}

main()
  .catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : 'Error ejecutando bootstrap-admin.';
    console.error(message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
