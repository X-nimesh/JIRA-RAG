import { Injectable } from '@nestjs/common';
import { VectorDbService } from '../vectordb/vectordb.service';

import { EmbeddingService } from '../embeddings/embedding.service';
import { LLMService } from '../llm/llm.service';
import { McpService } from '../mcp/mcp.service';

@Injectable()
export class ChatService {
  constructor(
    private readonly vectordb: VectorDbService,
    private readonly mcp: McpService,
    private readonly embedding: EmbeddingService,
    private readonly llm: LLMService,
  ) {}

  async handleChat(query: string) {
    // 1. Embed the query
    const queryEmbedding = await this.embedding.generateEmbedding(query);

    // 2. Search ChromaDB (VectorDbService)
    const chromaResults = await this.vectordb.searchSimilar(queryEmbedding, 5);

    // 3. If not enough context or needs real-time, query MCP
    let mcpResults: Array<{ content: string; source: string }> = [];
  
    if (chromaResults.length < 2 || this.mcp.requiresRealtime(query)) {
      mcpResults = await this.mcp.query(query);
    }
    console.log({ mcpResults });
    // 4. Merge contexts
    const context = [
      ...chromaResults.map((r) => r.content),
      ...mcpResults.map((r) => r.content),
    ].join('\n---\n');

    // 5. Send to LLM
    // Combine context and query for prompt
    const prompt = `Context:\n${context}\n\nUser Query: ${query}`;
    const answer = await this.llm.generateResponse(prompt);

    // 6. Return response
    return {
      answer,
      sources: [
        ...chromaResults.map((r) => r.metadata?.source || 'chroma'),
        ...mcpResults.map((r) => r.source),
      ],
    };
  }
}
