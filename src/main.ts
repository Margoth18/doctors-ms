import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { Logger, ValidationPipe } from '@nestjs/common';
import { envVars } from './config/envs.validator';

async function bootstrap() {
  const logger = new Logger('MS-Doctors');
  
  // Crear el microservicio NATS
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [envVars.NATS_SERVER], 
        
      }
    }
  );

  // Habilitamos las validaciones globales
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true, // Opcional: transforma los tipos automáticamente
  }));

  await app.listen();

  // Mensaje de log más informativo
  logger.log(`Microservicio Doctors-MS ejecutándose en NATS SERVER: ${envVars.NATS_SERVER}`);
  logger.log(`Entorno: ${envVars.NATS_SERVER}`);
}

bootstrap();
