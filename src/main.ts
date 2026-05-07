import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import * as path from 'path';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/response.interceptor';
import { GlobalExceptionFilter } from './common/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  app.enableCors();
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
  app.use(cookieParser());

  // Serve uploaded files as static assets
  const uploadDir = process.env.UPLOAD_DIR || './uploads';
  app.useStaticAssets(path.resolve(uploadDir), { prefix: '/uploads' });

  // Consistent error shape for every thrown exception
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Wrap every successful response in { success, statusCode, message, data }
  app.useGlobalInterceptors(new ResponseInterceptor());

  // Validate & transform request body DTOs; strip unknown fields
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Khorchapati API')
    .setDescription('Bangladesh-first AI family cost-control mobile app API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);

  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Khorchapati API running on http://localhost:${port}`);
  console.log(`Swagger docs at  http://localhost:${port}/docs`);
}

bootstrap();
