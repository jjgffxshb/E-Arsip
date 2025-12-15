import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Global prefix
  app.setGlobalPrefix('api/v1');

  // CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
  });

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger Documentation
  const config = new DocumentBuilder()
    .setTitle('E-Arsip API')
    .setDescription(
      'API Aplikasi Arsip Digital - Kepatuhan Permendagri No. 1 Tahun 2023',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Autentikasi dan Otorisasi')
    .addTag('users', 'Manajemen Pengguna')
    .addTag('organizations', 'Manajemen OPD')
    .addTag('classifications', 'Klasifikasi Arsip')
    .addTag('documents', 'Manajemen Naskah Dinas')
    .addTag('dispositions', 'Disposisi')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT || 3001;
  await app.listen(port);

  console.log(`🚀 E-Arsip API running on: http://localhost:${port}`);
  console.log(`📚 API Documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
