import { Controller, Post, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiParam } from '@nestjs/swagger';
import { IngestionService } from './ingestion.service';
import {
  IngestTicketResponseDto,
  IngestionStatsResponseDto,
} from '../../common/dtos/ingestion.dto';

@ApiTags('ingestion')
@Controller('ingestion')
export class IngestionController {
  constructor(private readonly ingestionService: IngestionService) {}

  @Post('ticket/:ticketId')
  @ApiOperation({ summary: 'Manually ingest a specific Jira ticket' })
  @ApiParam({
    name: 'ticketId',
    description: 'Jira ticket ID (e.g., PROJ-123)',
    example: 'PROJ-123',
  })
  @ApiResponse({
    status: 200,
    description: 'Ticket successfully ingested',
    type: IngestTicketResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async ingestTicket(
    @Param('ticketId') ticketId: string,
  ): Promise<IngestTicketResponseDto> {
    return await this.ingestionService.ingestSpecificTicket(ticketId);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get ingestion statistics' })
  @ApiResponse({
    status: 200,
    description: 'Ingestion statistics retrieved',
    type: IngestionStatsResponseDto,
  })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getStats(): Promise<IngestionStatsResponseDto> {
    return await this.ingestionService.getIngestionStats();
  }
}
