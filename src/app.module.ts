import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AppConfigModule } from './config/config.module';
import { JiraModule } from './modules/jira/jira.module';
import { ConfluenceModule } from './modules/confluence/confluence.module';
import { TextSplitterModule } from './modules/text-splitter/text-splitter.module';
import { EmbeddingsModule } from './modules/embeddings/embeddings.module';
import { VectorDbModule } from './modules/vectordb/vectordb.module';
import { LLMModule } from './modules/llm/llm.module';
import { IngestionModule } from './modules/ingestion/ingestion.module';
import { QueryModule } from './modules/query/query.module';
import { ValidationModule } from './validation/validation.module';
import { ChatModule } from './modules/chat/chat.module';

@Module({
  imports: [
    AppConfigModule,
    ScheduleModule.forRoot(),
    ValidationModule,
    JiraModule,
    ConfluenceModule,
    TextSplitterModule,
    EmbeddingsModule,
    VectorDbModule,
    LLMModule,
    IngestionModule,
    QueryModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
