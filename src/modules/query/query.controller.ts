import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { QueryService } from './query.service';
import { TicketQueryRequestDto, GeneralQueryRequestDto, QueryResponseDto } from '../../common/dtos/query.dto';

@ApiTags('query')
@Controller('query')
export class QueryController {
  constructor(private readonly queryService: QueryService) {}

  @Post('ticket')
  @ApiOperation({ summary: 'Query information about a specific Jira ticket' })
  @ApiResponse({ status: 200, description: 'Query processed successfully', type: QueryResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid request data' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async queryTicket(@Body() request: TicketQueryRequestDto): Promise<QueryResponseDto> {
    return await this.queryService.queryTicket(request);
  }

  @Post('general')
  @ApiOperation({ summary: 'Query general information across all ingested data' })
  @ApiResponse({ status: 200, description: 'Query processed successfully', type: QueryResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid request data' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async queryGeneral(@Body() request: GeneralQueryRequestDto): Promise<QueryResponseDto> {
    return await this.queryService.queryGeneral(request);
  }
}
