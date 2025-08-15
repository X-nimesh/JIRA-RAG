import { Module } from '@nestjs/common';
import { QueryService } from './query.service';
import { QueryController } from './query.controller';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { VectorDbModule } from '../vectordb/vectordb.module';
import { LLMModule } from '../llm/llm.module';

@Module({
  imports: [EmbeddingsModule, VectorDbModule, LLMModule],
  controllers: [QueryController],
  providers: [QueryService],
  exports: [QueryService],
})
export class QueryModule {}
