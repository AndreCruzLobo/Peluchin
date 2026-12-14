import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.set('trust proxy', 1);
  const configuredOrigins = [
    ...(process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173').split(','),
    ...(process.env.FRONTEND_ORIGINS ?? '').split(','),
  ].map((origin) => origin.trim()).filter(Boolean);

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void,
    ) => {
      const localDevelopmentOrigin =
        process.env.NODE_ENV !== 'production' &&
        /^https?:\/\/(?:localhost|127\.0\.0\.1):517\d$/.test(origin ?? '');
      callback(
        null,
        !origin || configuredOrigins.includes(origin) || localDevelopmentOrigin,
      );
    },
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Peluchín API')
    .setDescription(
      'API de gestión y adopción responsable de mascotas en La Paz, Bolivia (incluye trazabilidad bajo Ley 700).',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
}
await bootstrap();
