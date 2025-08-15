import { Module } from '@nestjs/common';
import { IngestionService } from './ingestion.service';
import { IngestionController } from './ingestion.controller';
import { JiraModule } from '../jira/jira.module';
import { ConfluenceModule } from '../confluence/confluence.module';
import { TextSplitterModule } from '../text-splitter/text-splitter.module';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { VectorDbModule } from '../vectordb/vectordb.module';

@Module({
  imports: [
    JiraModule,
    ConfluenceModule,
    TextSplitterModule,
    EmbeddingsModule,
    VectorDbModule,
  ],
  controllers: [IngestionController],
  providers: [IngestionService],
  exports: [IngestionService],
})
export class IngestionModule {}
