import { ValidationPipe } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test, type TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcryptjs';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { GoogleRecaptchaService } from '../src/auth/google-recaptcha.service.js';
import { MailService } from '../src/auth/mail.service.js';
import { Role } from '../src/generated/prisma/enums.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

describe('Peluchín flujos completos (e2e)', () => {
  let app: NestExpressApplication<App>;
  let prisma: PrismaService;
  let jwtService: JwtService;

  const runId = `${Date.now()}-${Math.floor(Math.random() * 10_000)}`;
  const adminEmail = `e2e-admin-${runId}@peluchin.test`;
  const user1Email = `e2e-user1-${runId}@peluchin.test`;
  const user2Email = `e2e-user2-${runId}@peluchin.test`;
  const sentResetUrls: string[] = [];

  const createdUserIds: string[] = [];
  let createdAnimalId: number | null = null;
  let createdProductId: number | null = null;

  let adminToken = '';
  let user1Token = '';
  let user2Token = '';
  let solicitud1Id = '';
  let solicitud2Id = '';
  let followUpId = '';

  const recaptchaMock = {
    verifyToken: vi.fn(async (token: string) => {
      if (!token || token === 'invalid-captcha') {
        throw new Error('La verificación reCAPTCHA no es válida.');
      }
    }),
  };

  const mailMock = {
    sendPasswordReset: vi.fn(async (_email: string, resetUrl: string) => {
      sentResetUrls.push(resetUrl);
    }),
  };

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(GoogleRecaptchaService)
      .useValue(recaptchaMock)
      .overrideProvider(MailService)
      .useValue(mailMock)
      .compile();

    app = moduleFixture.createNestApplication<NestExpressApplication>();
    app.set('trust proxy', 1);
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();

    prisma = moduleFixture.get(PrismaService);
    jwtService = moduleFixture.get(JwtService);

    const adminPasswordHash = await bcrypt.hash('AdminSegura123!', 4);
    const admin = await prisma.user.create({
      data: {
        nombre: 'Admin',
        apellido: 'E2E',
        email: adminEmail,
        telefono: '+591 70000001',
        passwordHash: adminPasswordHash,
        role: Role.ADMIN,
      },
    });
    createdUserIds.push(admin.id);
    adminToken = await jwtService.signAsync({
      sub: admin.id,
      email: admin.email,
      role: 'admin',
    });
  });

  afterAll(async () => {
    if (prisma) {
      if (createdProductId !== null) {
        await prisma.inventoryMovement.deleteMany({
          where: { productId: createdProductId },
        });
        await prisma.inventoryProduct.deleteMany({
          where: { id: createdProductId },
        });
      }
      if (createdUserIds.length > 0) {
        await prisma.followUp.deleteMany({
          where: { solicitud: { usuarioId: { in: createdUserIds } } },
        });
        await prisma.adoptionRequest.deleteMany({
          where: { usuarioId: { in: createdUserIds } },
        });
        await prisma.volunteerApplication.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await prisma.donation.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await prisma.accessLog.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
        await prisma.passwordResetToken.deleteMany({
          where: { userId: { in: createdUserIds } },
        });
      }
      if (createdAnimalId !== null) {
        await prisma.animal.deleteMany({ where: { id: createdAnimalId } });
      }
      if (createdUserIds.length > 0) {
        await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
      }
    }
    if (app) {
      await app.close();
    }
  });

  it('valida registro con contraseña segura y reCAPTCHA, y registra IP por trust proxy', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        nombre: 'Lucía',
        apellido: 'Prueba',
        email: user1Email,
        telefono: '+591 71111111',
        password: '123',
        recaptchaToken: 'valid-captcha',
      })
      .expect(400);

    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        nombre: 'Lucía',
        apellido: 'Prueba',
        email: user1Email,
        telefono: '+591 71111111',
        password: 'Segura123!',
      })
      .expect(400);

    const resUser1 = await request(app.getHttpServer())
      .post('/api/auth/register')
      .set('X-Forwarded-For', '203.0.113.42')
      .set('User-Agent', 'PeluchinE2E/1.0')
      .send({
        nombre: 'Lucía',
        apellido: 'Prueba',
        email: user1Email,
        telefono: '+591 71111111',
        password: 'Segura123!',
        recaptchaToken: 'valid-captcha',
      })
      .expect(201);

    createdUserIds.push(resUser1.body.user.id);
    user1Token = resUser1.body.accessToken;
    expect(resUser1.body.user.role).toBe('user');

    const resUser2 = await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({
        nombre: 'Carlos',
        apellido: 'Prueba',
        email: user2Email,
        telefono: '+591 72222222',
        password: 'Segura123!',
        recaptchaToken: 'valid-captcha',
      })
      .expect(201);
    createdUserIds.push(resUser2.body.user.id);
    user2Token = resUser2.body.accessToken;

    await request(app.getHttpServer())
      .get('/api/access-logs')
      .set('Authorization', `Bearer ${user1Token}`)
      .expect(403);

    const logsRes = await request(app.getHttpServer())
      .get('/api/access-logs')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const logIngreso = logsRes.body.find(
      (log: { usuario: string; evento: string }) =>
        log.usuario === user1Email && log.evento === 'ingreso',
    );
    expect(logIngreso).toBeDefined();
    expect(logIngreso.ip).toBe('203.0.113.42');
    expect(logIngreso.browser).toContain('PeluchinE2E');
  });

  it('bloquea tras 3 intentos fallidos, recupera contraseña de un solo uso y registra salida', async () => {
    for (let i = 0; i < 2; i += 1) {
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({
          identifier: user1Email,
          password: 'Incorrecta1!',
          recaptchaToken: 'valid-captcha',
        })
        .expect(401);
    }

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        identifier: user1Email,
        password: 'Incorrecta1!',
        recaptchaToken: 'valid-captcha',
      })
      .expect(429);

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        identifier: user1Email,
        password: 'Segura123!',
        recaptchaToken: 'valid-captcha',
      })
      .expect(429);

    await request(app.getHttpServer())
      .post('/api/auth/password/forgot')
      .send({
        email: user1Email,
        recaptchaToken: 'valid-captcha',
      })
      .expect(201);

    expect(sentResetUrls.length).toBe(1);
    const resetToken = new URL(sentResetUrls[0]).hash.split('token=')[1];
    expect(resetToken).toBeTruthy();

    await request(app.getHttpServer())
      .post('/api/auth/password/reset')
      .send({ token: resetToken, password: 'NuevaSegura456!' })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/auth/password/reset')
      .send({ token: resetToken, password: 'OtraSegura789!' })
      .expect(400);

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        identifier: user1Email,
        password: 'NuevaSegura456!',
        recaptchaToken: 'valid-captcha',
      })
      .expect(201);
    user1Token = loginRes.body.accessToken;

    await request(app.getHttpServer())
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${user1Token}`)
      .expect(201);

    const logsRes = await request(app.getHttpServer())
      .get('/api/access-logs')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const logSalida = logsRes.body.find(
      (log: { usuario: string; evento: string }) =>
        log.usuario === user1Email && log.evento === 'salida',
    );
    expect(logSalida).toBeDefined();
  });

  it('ejecuta CRUD de animales con eliminación lógica y restauración', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/animals')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nombre: `Peludo-${runId}`,
        especie: 'Perro',
        edad: '2 años',
        sexo: 'Macho',
        descripcion: 'Perro de prueba para validar eliminación lógica.',
        imagen: 'https://images.unsplash.com/photo-1552053831-71594a27632d',
        estado: 'Disponible',
        ubicacion: 'La Paz',
      })
      .expect(201);

    createdAnimalId = createRes.body.id;

    await request(app.getHttpServer())
      .delete(`/api/animals/${createdAnimalId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .get(`/api/animals/${createdAnimalId}`)
      .expect(404);

    const adminList = await request(app.getHttpServer())
      .get('/api/animals/admin/all')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const foundInactive = adminList.body.find(
      (animal: { id: number; activo: boolean }) => animal.id === createdAnimalId,
    );
    expect(foundInactive?.activo).toBe(false);

    await request(app.getHttpServer())
      .patch(`/api/animals/${createdAnimalId}/restore`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    const publicAnimal = await request(app.getHttpServer())
      .get(`/api/animals/${createdAnimalId}`)
      .expect(200);
    expect(publicAnimal.body.activo).toBe(true);
  });

  it('completa flujo de adopción Ley 700, confirmación presencial, seguimientos y devolución segura', async () => {
    expect(createdAnimalId).not.toBeNull();

    await request(app.getHttpServer())
      .post('/api/adoptions')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        animalId: createdAnimalId,
        usuarioNombre: 'Lucía Prueba',
        usuarioEmail: user1Email,
        telefono: '+591 71111111',
        direccion: 'Sopocachi, La Paz',
        motivo: 'Tengo patio amplio y tiempo para cuidarlo.',
        tieneOtrosAnimales: 'No',
        tieneEspacio: 'Sí',
        aceptaLey700: false,
      })
      .expect(400);

    const s1 = await request(app.getHttpServer())
      .post('/api/adoptions')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        animalId: createdAnimalId,
        usuarioNombre: 'Lucía Prueba',
        usuarioEmail: user1Email,
        telefono: '+591 71111111',
        direccion: 'Sopocachi, La Paz',
        motivo: 'Tengo patio amplio y tiempo para cuidarlo.',
        tieneOtrosAnimales: 'No',
        tieneEspacio: 'Sí',
        aceptaLey700: true,
      })
      .expect(201);
    solicitud1Id = s1.body.id;

    const s2 = await request(app.getHttpServer())
      .post('/api/adoptions')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        animalId: createdAnimalId,
        usuarioNombre: 'Carlos Prueba',
        usuarioEmail: user2Email,
        telefono: '+591 72222222',
        direccion: 'Miraflores, La Paz',
        motivo: 'Busco un compañero tranquilo para mi hogar.',
        tieneOtrosAnimales: 'No',
        tieneEspacio: 'Sí',
        aceptaLey700: true,
      })
      .expect(201);
    solicitud2Id = s2.body.id;

    await request(app.getHttpServer())
      .patch(`/api/adoptions/${solicitud1Id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ estado: 'Aprobada para visita' })
      .expect(200);

    await request(app.getHttpServer())
      .post(`/api/adoptions/${solicitud1Id}/confirm`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        verificacionCI: false,
        compromisoFisicoFirmado: true,
      })
      .expect(400);

    const confirmRes = await request(app.getHttpServer())
      .post(`/api/adoptions/${solicitud1Id}/confirm`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        verificacionCI: true,
        compromisoFisicoFirmado: true,
        observacionVisita: 'Entrevista aprobada y CI verificado en persona.',
      })
      .expect(201);

    expect(confirmRes.body.estado).toBe('Adoptada');
    expect(confirmRes.body.autorizadoPor).toBe(adminEmail);
    expect(confirmRes.body.seguimientos).toHaveLength(3);
    followUpId = confirmRes.body.seguimientos[0].id;

    const s2After = await request(app.getHttpServer())
      .get(`/api/adoptions/${solicitud2Id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(s2After.body.estado).toBe('Cerrada');

    const followUpRes = await request(app.getHttpServer())
      .patch(`/api/followups/${followUpId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        estado: 'En buen estado',
        nota: 'Control de 15 días satisfactorio.',
      })
      .expect(200);
    expect(followUpRes.body.estado).toBe('En buen estado');

    const reportRes = await request(app.getHttpServer())
      .post(`/api/adoptions/${solicitud1Id}/report`)
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        tipo: 'Devolución segura',
        motivo: 'Viaje de emergencia, necesito coordinar entrega segura.',
      })
      .expect(201);
    expect(reportRes.body.reporteProblema.atendido).toBe(false);

    const attendedRes = await request(app.getHttpServer())
      .patch(`/api/adoptions/${solicitud1Id}/report/attend`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(attendedRes.body.reporteProblema.atendido).toBe(true);
  });

  it('valida voluntariado, donaciones sin pagos e inventario con control de stock', async () => {
    const volRes = await request(app.getHttpServer())
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        disponibilidad: 'Fines de semana por la mañana',
        motivacion: 'Apoyar en paseos y limpieza del albergue.',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/volunteers')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        disponibilidad: 'Tardes',
        motivacion: 'Segundo intento duplicado pendiente.',
      })
      .expect(409);

    const volUpdate = await request(app.getHttpServer())
      .patch(`/api/volunteers/${volRes.body.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ estado: 'Aceptada' })
      .expect(200);
    expect(volUpdate.body.estado).toBe('Aceptada');

    const donRes = await request(app.getHttpServer())
      .post('/api/donations')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        tipo: 'Dinero',
        descripcion: 'Aporte para vacunas.',
        montoBs: 150,
      })
      .expect(201);
    const donUpdate = await request(app.getHttpServer())
      .patch(`/api/donations/${donRes.body.id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ estado: 'Recibida' })
      .expect(200);
    expect(donUpdate.body.estado).toBe('Recibida');

    const prodRes = await request(app.getHttpServer())
      .post('/api/inventory/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        nombre: `Alimento-E2E-${runId}`,
        categoria: 'Alimento',
        unidad: 'bolsa',
        stockInicial: 2,
        stockMinimo: 1,
      })
      .expect(201);
    createdProductId = prodRes.body.id;

    const salidaOk = await request(app.getHttpServer())
      .post(`/api/inventory/products/${createdProductId}/movements`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        tipo: 'Salida',
        cantidad: 1,
        motivo: 'Consumo diario del albergue',
      })
      .expect(201);
    expect(salidaOk.body.tipo).toBe('Salida');
    expect(salidaOk.body.cantidad).toBe(1);

    const productsAfter = await request(app.getHttpServer())
      .get('/api/inventory/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const updatedProduct = productsAfter.body.find(
      (item: { id: number }) => item.id === createdProductId,
    );
    expect(updatedProduct.stock).toBe(1);
    expect(updatedProduct.bajoStock).toBe(true);

    await request(app.getHttpServer())
      .post(`/api/inventory/products/${createdProductId}/movements`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        tipo: 'Salida',
        cantidad: 5,
        motivo: 'Intento de salida superior al stock',
      })
      .expect(400);
  });
});
