import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import OpenAI from 'openai';

export type LLMProvider = 'local' | 'openai';

@Injectable()
export class LLMService {
  private readonly logger = new Logger(LLMService.name);
  private readonly provider: LLMProvider;
  private readonly openai: OpenAI;
  private readonly llamaApiUrl: string;
  private readonly llamaModel: string;

  constructor(private configService: ConfigService) {
    this.provider = (this.configService.get<string>('LLM_PROVIDER') as LLMProvider) || 'local';
    this.llamaApiUrl = this.configService.get<string>('LLAMA_API_URL') || 'http://localhost:11434/api/generate';
    this.llamaModel = this.configService.get<string>('LLAMA_MODEL') || 'llama3:8b';

    if (this.provider === 'openai') {
      const apiKey = this.configService.get<string>('OPENAI_API_KEY');
      if (!apiKey) {
        throw new Error('OpenAI API key is required when LLM_PROVIDER is set to openai');
      }
      this.openai = new OpenAI({ apiKey });
    }

    this.logger.log(`LLM Service initialized with provider: ${this.provider}`);
  }

  async generateResponse(prompt: string): Promise<string> {
    try {
      switch (this.provider) {
        case 'local':
          return await this.generateWithLLaMA(prompt);
        case 'openai':
          return await this.generateWithOpenAI(prompt);
        default:
          throw new Error(`Unsupported LLM provider: ${this.provider}`);
      }
    } catch (error) {
      this.logger.error(`Error generating response with ${this.provider}:`, error.message);
      throw new Error(`Failed to generate response: ${error.message}`);
    }
  }

  private async generateWithLLaMA(prompt: string): Promise<string> {
    try {
      const response = await axios.post(this.llamaApiUrl, {
        model: this.llamaModel,
        prompt,
        stream: false,
        options: {
          temperature: 0.2,
          top_p: 0.9,
          max_tokens: 1000,
        },
      });
      return response.data.response || 'No response generated';
    } catch (error) {
      this.logger.error('Error generating response with LLaMA:', error.message);
      throw new Error(`LLaMA generation failed: ${error.message}`);
    }
  }

  private async generateWithOpenAI(prompt: string): Promise<string> {
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that answers questions based on the provided context from Jira tickets and Confluence pages.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.2,
        max_tokens: 1000,
      });
      return response.choices[0]?.message?.content || 'No response generated';
    } catch (error) {
      this.logger.error('Error generating response with OpenAI:', error.message);
      throw new Error(`OpenAI generation failed: ${error.message}`);
    }
  }

  getProvider(): LLMProvider {
    return this.provider;
  }

  async testConnection(): Promise<boolean> {
    try {
      const testPrompt = 'Hello, this is a test.';
      await this.generateResponse(testPrompt);
      return true;
    } catch (error) {
      this.logger.error('LLM connection test failed:', error.message);
      return false;
    }
  }
}
