import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { JiraService } from '../jira/jira.service';
import { ConfluenceService } from '../confluence/confluence.service';
import { TextSplitterService } from '../text-splitter/text-splitter.service';
import { EmbeddingService } from '../embeddings/embedding.service';
import { VectorDbService } from '../vectordb/vectordb.service';
import { cleanRegex } from 'zod/v4/core/util';

@Injectable()
export class IngestionService {
  private readonly logger = new Logger(IngestionService.name);
  private lastIngestionTime: Date = new Date();

  constructor(
    private jiraService: JiraService,
    private confluenceService: ConfluenceService,
    private textSplitterService: TextSplitterService,
    private embeddingService: EmbeddingService,
    private vectorDbService: VectorDbService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async ingestUpdatedContent() {
    this.logger.log('Starting scheduled ingestion...');
    const startTime = Date.now();

    try {
      const tickets = await this.jiraService.fetchUpdatedTickets(this.lastIngestionTime);
      
      for (const ticket of tickets) {
        await this.processTicket(ticket);
      }

      this.lastIngestionTime = new Date();
      const processingTime = Date.now() - startTime;
      this.logger.log(`Scheduled ingestion completed in ${processingTime}ms. Processed ${tickets.length} tickets.`);
    } catch (error) {
      this.logger.error('Error in scheduled ingestion:', error.message);
    }
  }

  async ingestSpecificTicket(ticketId: string) {
    this.logger.log(`Starting manual ingestion for ticket: ${ticketId}`);
    const startTime = Date.now();

    try {
      const tickets = await this.jiraService.fetchUpdatedTickets(new Date(0));
      const ticket = tickets.find(t => t.ticketKey === ticketId);
      
      if (!ticket) {
        throw new Error(`Ticket ${ticketId} not found`);
      }

      console.log(ticket);
      const chunksCreated = await this.processTicket(ticket);
      const processingTime = Date.now() - startTime;

      return {
        success: true,
        ticketId,
        chunksCreated,
        processingTime,
        message: `Ticket ${ticketId} successfully ingested`,
      };
    } catch (error) {
      this.logger.error(`Error in manual ingestion for ${ticketId}:`, error.message);
      throw new Error(`Failed to ingest ticket: ${error.message}`);
    }
  }

  private async processTicket(ticket: any): Promise<number> {
    try {
      // Prepare ticket content
      const ticketContent = `Ticket: ${ticket.ticketKey}\nSummary: ${ticket.summary}\nDescription: ${ticket.description}`;
      
      // Search for related Confluence pages
      const confluencePages = await this.confluenceService.searchPages(ticket.summary);
      console.log(confluencePages);
      let confluenceContent = '';
      
      for (const page of confluencePages.slice(0, 3)) { // Limit to 3 pages
        try {
          const pageContent = await this.confluenceService.fetchPageContent(page.id);
          confluenceContent += `\n\nConfluence Page: ${page.title}\n${pageContent}`;
        } catch (error) {
          this.logger.warn(`Failed to fetch Confluence page ${page.id}: ${error.message}`);
        }
      }

      // Combine content
      const fullContent = ticketContent + confluenceContent;
      
      // Split into chunks
      const chunks = await this.textSplitterService.splitText(fullContent);
      
      // Generate embeddings
      const embeddings = await this.embeddingService.generateEmbeddings(chunks);
      
      // Prepare documents for vector store
      const ids: string[] = [];
      const contents: string[] = [];
      const metadatas: any[] = [];

      chunks.forEach((chunk, index) => {
        const id = `${ticket.ticketKey}_chunk_${index}`;
        ids.push(id);
        contents.push(chunk);
        metadatas.push({
          ticketKey: ticket.ticketKey,
          source: 'jira',
          url: ticket.url,
          chunk_index: index,
          summary: ticket.summary,
          updated: ticket.updated,
        });
      });

      // Store in vector database
      await this.vectorDbService.upsertDocuments(ids, contents, embeddings, metadatas);
      
      this.logger.log(`Processed ticket ${ticket.ticketKey}: ${chunks.length} chunks created`);
      return chunks.length;
    } catch (error) {
      this.logger.error(`Error processing ticket ${ticket.ticketKey}:`, error.message);
      throw new Error(`Failed to process ticket: ${error.message}`);
    }
  }

  async getIngestionStats() {
    try {
      const collectionInfo = await this.vectorDbService.getCollectionInfo();
      
      return {
        totalDocuments: collectionInfo.count,
        uniqueTickets: collectionInfo.count, // Simplified - could be enhanced
        confluencePages: 0, // Could be enhanced to track separately
        lastIngestion: this.lastIngestionTime.toISOString(),
        collectionName: collectionInfo.name,
      };
    } catch (error) {
      this.logger.error('Error getting ingestion stats:', error.message);
      throw new Error(`Failed to get ingestion stats: ${error.message}`);
    }
  }
}
