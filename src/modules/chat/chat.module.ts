import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ChatService } from './chat.service';
import { VectorDbService } from '../vectordb/vectordb.service';
import { McpService } from '../mcp/mcp.service';
import { EmbeddingService } from '../embeddings/embedding.service';
import { LLMService } from '../llm/llm.service';
import { ConfluenceService } from '../confluence/confluence.service';
import { JiraService } from '../jira/jira.service';

@Module({
  controllers: [ChatController],
  providers: [
    ChatService,
    VectorDbService,
    McpService,
    EmbeddingService,
    LLMService,
    ConfluenceService,
    JiraService,
  ],
})
export class ChatModule {}
