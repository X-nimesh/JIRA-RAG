import { ApiProperty } from '@nestjs/swagger';

export class IngestTicketResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Ticket ID that was processed',
    example: 'PROJ-123',
  })
  ticketId: string;

  @ApiProperty({
    description: 'Number of chunks created',
    example: 3,
  })
  chunksCreated: number;

  @ApiProperty({
    description: 'Processing time in milliseconds',
    example: 1250,
  })
  processingTime: number;

  @ApiProperty({
    description: 'Additional message',
    example: 'Ticket PROJ-123 successfully ingested',
  })
  message: string;
}

export class ManualIngestionResponseDto {
  @ApiProperty({
    description: 'Success status',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'Number of tickets processed',
    example: 5,
  })
  ticketsProcessed: number;

  @ApiProperty({
    description: 'Total chunks created',
    example: 15,
  })
  totalChunks: number;

  @ApiProperty({
    description: 'Processing time in milliseconds',
    example: 5000,
  })
  processingTime: number;

  @ApiProperty({
    description: 'Additional message',
    example: 'Manual ingestion completed successfully',
  })
  message: string;
}

export class IngestionStatsResponseDto {
  @ApiProperty({
    description: 'Total number of documents in the vector store',
    example: 150,
  })
  totalDocuments: number;

  @ApiProperty({
    description: 'Number of unique tickets',
    example: 25,
  })
  uniqueTickets: number;

  @ApiProperty({
    description: 'Number of Confluence pages',
    example: 10,
  })
  confluencePages: number;

  @ApiProperty({
    description: 'Last ingestion timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  lastIngestion: string;

  @ApiProperty({
    description: 'Collection name',
    example: 'jira_confluence_chunks',
  })
  collectionName: string;
}

export class HealthResponseDto {
  @ApiProperty({
    description: 'Application status',
    example: 'healthy',
  })
  status: string;

  @ApiProperty({
    description: 'Application uptime in seconds',
    example: 3600,
  })
  uptime: number;

  @ApiProperty({
    description: 'Current timestamp',
    example: '2024-01-15T10:30:00Z',
  })
  timestamp: string;

  @ApiProperty({
    description: 'LLM provider status',
    example: {
      provider: 'local',
      status: 'connected',
      model: 'llama3:8b',
    },
  })
  llm: {
    provider: string;
    status: string;
    model: string;
  };

  @ApiProperty({
    description: 'Vector database status',
    example: {
      status: 'connected',
      documents: 150,
      collection: 'jira_confluence_chunks',
    },
  })
  vectordb: {
    status: string;
    documents: number;
    collection: string;
  };
}
