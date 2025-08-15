import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, Min, Max, IsNotEmpty } from 'class-validator';

export class QueryRequestDto {
  @ApiProperty({
    description: 'The question to ask',
    example: 'What is the current status of this ticket?',
  })
  @IsString()
  @IsNotEmpty()
  question: string;

  @ApiProperty({
    description: 'Number of similar documents to retrieve',
    example: 5,
    minimum: 1,
    maximum: 20,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(20)
  limit?: number = 5;
}

export class TicketQueryRequestDto extends QueryRequestDto {
  @ApiProperty({
    description: 'Jira ticket ID (e.g., PROJ-123)',
    example: 'PROJ-123',
  })
  @IsString()
  @IsNotEmpty()
  ticketId: string;
}

export class GeneralQueryRequestDto extends QueryRequestDto {
  @ApiProperty({
    description: 'Optional ticket ID to filter results',
    example: 'PROJ-123',
    required: false,
  })
  @IsOptional()
  @IsString()
  ticketId?: string;
}

export class QueryResponseDto {
  @ApiProperty({
    description: 'The generated answer',
    example: 'Based on the ticket information, the current status is "In Progress"...',
  })
  answer: string;

  @ApiProperty({
    description: 'List of relevant documents used to generate the answer',
    type: [Object],
  })
  sources: Array<{
    content: string;
    metadata: {
      ticketKey?: string;
      source: string;
      url?: string;
      chunk_index: number;
    };
    distance: number;
  }>;

  @ApiProperty({
    description: 'The LLM provider used',
    example: 'local',
  })
  provider: string;

  @ApiProperty({
    description: 'Processing time in milliseconds',
    example: 1250,
  })
  processingTime: number;
}
