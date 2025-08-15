import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service';
import { LLMService } from './modules/llm/llm.service';
import { HealthResponseDto } from './common/dtos/ingestion.dto';

@ApiTags('health')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly llmService: LLMService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get application welcome message' })
  @ApiResponse({ status: 200, description: 'Welcome message' })
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  @ApiOperation({ 
    summary: 'Get application health status',
    description: 'Returns the health status of the application including LLM provider connection status'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Health status retrieved successfully',
    type: HealthResponseDto
  })
  async getHealth(): Promise<HealthResponseDto> {
    const llmConnection = await this.llmService.testConnection();
        return {
      status: 'healthy',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      llm: {
        provider: this.llmService.getProvider(),
        status: llmConnection ? 'connected' : 'disconnected',
        model: 'llama3:8b',
      },
      vectordb: {
        status: 'connected',
        documents: 0,
        collection: 'jira_confluence_chunks',
      },
    };
  }
}
