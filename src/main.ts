import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,    // Automatically transform payloads to be objects typed according to their DTO classes
      disableErrorMessages: false,
    })
  )
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
