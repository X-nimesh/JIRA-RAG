import { Injectable, Logger } from '@nestjs/common';
import { EmbeddingService } from '../embeddings/embedding.service';
import { VectorDbService } from '../vectordb/vectordb.service';
import { LLMService } from '../llm/llm.service';
import { QueryRequestDto, TicketQueryRequestDto, GeneralQueryRequestDto, QueryResponseDto } from '../../common/dtos/query.dto';

@Injectable()
export class QueryService {
  private readonly logger = new Logger(QueryService.name);

  constructor(
    private embeddingService: EmbeddingService,
    private vectorDbService: VectorDbService,
    private llmService: LLMService,
  ) {}

  async queryTicket(request: TicketQueryRequestDto): Promise<QueryResponseDto> {
    const startTime = Date.now();
    this.logger.log(`Processing ticket query for ${request.ticketId}: ${request.question}`);

    try {
      // Generate embedding for the question
      const questionEmbedding = await this.embeddingService.generateEmbedding(request.question);

      // Search for similar documents with ticket filter
      const filter = { ticketKey: request.ticketId };
      const similarDocs = await this.vectorDbService.searchSimilar(
        questionEmbedding,
        request.limit || 5,
        filter,
      );

      if (similarDocs.length === 0) {
        return {
          answer: `No relevant information found for ticket ${request.ticketId}. Please ensure the ticket has been ingested.`,
          sources: [],
          provider: this.llmService.getProvider(),
          processingTime: Date.now() - startTime,
        };
      }

      // Build context from similar documents
      const context = this.buildContext(similarDocs);

      // Generate prompt
      const prompt = this.buildPrompt(request.question, context, request.ticketId);

      // Generate answer using LLM
      const answer = await this.llmService.generateResponse(prompt);

      return {
        answer,
        sources: similarDocs.map(doc => ({
          content: doc.content,
          metadata: doc.metadata,
          distance: doc.distance,
        })),
        provider: this.llmService.getProvider(),
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error(`Error processing ticket query:`, error.message);
      throw new Error(`Failed to process query: ${error.message}`);
    }
  }

  async queryGeneral(request: GeneralQueryRequestDto): Promise<QueryResponseDto> {
    const startTime = Date.now();
    this.logger.log(`Processing general query: ${request.question}`);

    try {
      // Generate embedding for the question
      const questionEmbedding = await this.embeddingService.generateEmbedding(request.question);

      // Search for similar documents (with optional ticket filter)
      const filter = request.ticketId ? { ticketKey: request.ticketId } : undefined;
      const similarDocs = await this.vectorDbService.searchSimilar(
        questionEmbedding,
        request.limit || 5,
        filter,
      );

      if (similarDocs.length === 0) {
        return {
          answer: 'No relevant information found. Please ensure data has been ingested.',
          sources: [],
          provider: this.llmService.getProvider(),
          processingTime: Date.now() - startTime,
        };
      }

      // Build context from similar documents
      const context = this.buildContext(similarDocs);

      // Generate prompt
      const prompt = this.buildPrompt(request.question, context);

      // Generate answer using LLM
      const answer = await this.llmService.generateResponse(prompt);

      return {
        answer,
        sources: similarDocs.map(doc => ({
          content: doc.content,
          metadata: doc.metadata,
          distance: doc.distance,
        })),
        provider: this.llmService.getProvider(),
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error(`Error processing general query:`, error.message);
      throw new Error(`Failed to process query: ${error.message}`);
    }
  }

  private buildContext(similarDocs: Array<{ content: string; metadata: any; distance: number }>): string {
    return similarDocs
      .map((doc, index) => {
        const source = doc.metadata.source || 'unknown';
        const ticketKey = doc.metadata.ticketKey || 'N/A';
        return `[${index + 1}] Source: ${source}, Ticket: ${ticketKey}\n${doc.content}\n`;
      })
      .join('\n');
  }

  private buildPrompt(question: string, context: string, ticketId?: string): string {
    const ticketContext = ticketId ? `\n\nFocus on information related to ticket ${ticketId}.` : '';
    
    return `You are a helpful assistant that answers questions based on the provided context from Jira tickets and Confluence pages.

Context:
${context}

Question: ${question}${ticketContext}

Please provide a comprehensive answer based on the context above. If the context doesn't contain enough information to answer the question, please say so. Include relevant ticket numbers and sources when available.

Answer:`;
  }
}
