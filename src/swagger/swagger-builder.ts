import { DocumentBuilder } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('RAG System API')
  .setDescription('Retrieval-Augmented Generation system for Jira and Confluence integration')
  .setVersion('1.0')
  .addTag('health', 'Health check endpoints')
  .addTag('ingestion', 'Data ingestion endpoints')
  .addTag('query', 'RAG query endpoints')
  .addServer('http://localhost:3000', 'Development server')
  .build();
