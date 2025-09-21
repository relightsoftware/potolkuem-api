import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS для админки и фронтенда
  app.enableCors({
    origin: [
      'http://localhost:3000', // Фронтенд локально
      'http://localhost:3001', // Админка локально (если на 3001)
      'http://localhost:5173', // Vite админка локально
      'https://potolkuem.ru',   // Prod фронтенд (старый)
      'https://potolkuem.dev.relight.com.ru', // Prod фронтенд (новый)
      'https://admin.potolkuem.ru', // Prod админка (если есть)
      'https://relightsoftware-potolkuem-admin-49e4.twc1.net', // Prod админка (реальный)
      // Добавляем все возможные домены
      /^https:\/\/.*\.vercel\.app$/, // Все Vercel домены
      /^https:\/\/.*\.netlify\.app$/, // Все Netlify домены
      /^https:\/\/.*\.twc1\.net$/, // Все TWC домены
      /^https:\/\/.*\.relight\.com\.ru$/, // Все Relight домены
    ],
    credentials: true,
  });

  // Глобальная валидация
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Swagger документация
  const config = new DocumentBuilder()
    .setTitle('Потолкуем API')
    .setDescription('API для управления журналом Потолкуем')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(8080);
  console.log('🚀 API сервер запущен на http://localhost:8080');
  console.log('📚 Документация доступна на http://localhost:8080/api/docs');
}
bootstrap();