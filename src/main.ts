import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { setupSwagger } from './swagger/swagger-ui';
import { ValidationErrorFilter } from './validation-error.filter';
import { CONFIG_CONSTANTS } from './config/constant';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  
  // Enable validation
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Global exception filter
  app.useGlobalFilters(new ValidationErrorFilter());

  // Setup Swagger
  setupSwagger(app);
  
  const port = process.env.PORT || CONFIG_CONSTANTS.DEFAULT_PORT;
  await app.listen(port);
  
  logger.log(`🚀 ${CONFIG_CONSTANTS.APP_NAME} is running on: http://localhost:${port}`);
  logger.log(`📚 Swagger documentation: http://localhost:${port}/api`);
  logger.log(`📊 Ingestion stats: http://localhost:${port}/ingestion/stats`);
  logger.log(`🔍 Query endpoint: http://localhost:${port}/query`);
}
bootstrap();
