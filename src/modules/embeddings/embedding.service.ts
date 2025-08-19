import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import OpenAI from 'openai';
import axios from 'axios';

@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private openai: OpenAI | undefined;
  private provider: string;

  constructor(private configService: ConfigService) {
    this.provider =
      (this.configService.get<string>('LLM_PROVIDER') as string) || 'local';
    if (this.provider === 'openai') {
      const apiKey = this.configService.get<string>('OPENAI_API_KEY');
      if (!apiKey) {
        throw new Error('OpenAI API key is required for embeddings');
      }
      this.openai = new OpenAI({ apiKey });
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      if (this.provider === 'openai') {
        if (!this.openai) throw new Error('OpenAI client not initialized');
        const response = await this.openai.embeddings.create({
          model: 'text-embedding-3-small',
          input: text,
        });
        return response.data[0].embedding;
      } else if (this.provider === 'local') {
        // Example for Ollama local embedding endpoint
        const ollamaUrl =
          this.configService.get<string>('OLLAMA_EMBEDDING_URL') ||
          'http://localhost:11434/api/embeddings';
        const response = await axios.post<{ embedding: number[] }>(ollamaUrl, {
          model: 'llama3:8b',
          prompt: text,
        });
        return Array.isArray(response.data.embedding)
          ? response.data.embedding
          : [];
      } else {
        throw new Error(`Unknown LLM provider: ${this.provider}`);
      }
    } catch (error: any) {
      this.logger.error('Error generating embedding:', error?.message);
      throw new Error(`Failed to generate embedding: ${error?.message}`);
    }
  }

  async generateEmbeddings(texts: string[]): Promise<number[][]> {
    try {
      console.log({ provider: this.provider });
      if (this.provider === 'openai') {
        if (!this.openai) throw new Error('OpenAI client not initialized');
        const response = await this.openai.embeddings.create({
          model: 'text-embedding-3-small',
          input: texts,
        });
        return (response.data as any[]).map(
          (item: any) => item.embedding as number[],
        );
      } else if (this.provider === 'local') {
        const ollamaUrl =
          this.configService.get<string>('OLLAMA_EMBEDDING_URL') ||
          'http://localhost:11434/api/embeddings';
        // Ollama expects a single string for 'prompt', so send requests individually
        const results = await Promise.all(
          texts.map(async (text) => {
            const response = await axios.post<{ embedding?: number[] }>(
              ollamaUrl,
              {
                model: 'llama3:8b',
                prompt: text,
              },
            );
            return Array.isArray(response.data.embedding)
              ? response.data.embedding
              : [];
          }),
        );
        return results;
      } else {
        throw new Error(`Unknown LLM provider: ${this.provider}`);
      }
    } catch (error: any) {
      console.error(error);
      this.logger.error('Error generating embeddings:', error?.message);
      throw new Error(`Failed to generate embeddings: ${error?.message}`);
    }
  }
}
