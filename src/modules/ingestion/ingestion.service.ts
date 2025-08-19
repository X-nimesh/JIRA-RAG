import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { JiraService } from '../jira/jira.service';
import { ConfluenceService } from '../confluence/confluence.service';
import { TextSplitterService } from '../text-splitter/text-splitter.service';
import { EmbeddingService } from '../embeddings/embedding.service';
import { VectorDbService } from '../vectordb/vectordb.service';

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
      const tickets = await this.jiraService.fetchUpdatedTickets(
        this.lastIngestionTime,
      );

      for (const ticket of tickets) {
        await this.processTicket(ticket);
      }

      this.lastIngestionTime = new Date();
      const processingTime = Date.now() - startTime;
      this.logger.log(
        `Scheduled ingestion completed in ${processingTime}ms. Processed ${tickets.length} tickets.`,
      );
    } catch (error) {
      this.logger.error('Error in scheduled ingestion:', error.message);
    }
  }

  async ingestSpecificTicket(ticketId: string) {
    this.logger.log(`Starting manual ingestion for ticket: ${ticketId}`);
    const startTime = Date.now();

    try {
      const tickets = await this.jiraService.fetchUpdatedTickets(new Date(0));
      const ticket = tickets.find((t) => t.ticketKey === ticketId);

      if (!ticket) {
        throw new Error(`Ticket ${ticketId} not found`);
      }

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
      this.logger.error(
        `Error in manual ingestion for ${ticketId}:`,
        error.message,
      );
      console.log(error);
      throw new Error(`Failed to ingest ticket: ${error.message}`);
    }
  }

  private async processTicket(ticket: any): Promise<number> {
    try {
      // Prepare ticket content
      const ticketContent = `Ticket: ${ticket.ticketKey}\nSummary: ${ticket.summary}\nDescription: ${ticket.description}`;

      // Only fetch Confluence content for links found in the description
      const confluenceContent = '';

      // NEW: Extract links from description and fetch their content if they point to Confluence or docs
      let linkedDocsContent = '';
      if (ticket.description) {
        // Regex for URLs
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const links = ticket.description.match(urlRegex) || [];
        console.log({ links });
        for (const link of links) {
          // Check if link is a Confluence page (atlassian.net/wiki)
          if (link.includes('atlassian.net/wiki')) {
            try {
              // Try to extract the page title from the URL path
              // Example: .../pages/131219/Entity+Master+and+Multi-Region+Architecture
              const match = link.match(/\/pages\/\d+\/([^\/?#]+)/);
              if (match && match[1]) {
                // Decode the page title from the URL
                const pageTitle = decodeURIComponent(
                  match[1].replace(/\+/g, ' '),
                );
                // Search Confluence by page title
                const pages =
                  await this.confluenceService.searchPages(pageTitle);
                if (pages && pages.length > 0) {
                  const pageContent =
                    await this.confluenceService.fetchPageContent(pages[0].id);
                  linkedDocsContent += `\n\nLinked Confluence Page (from description): ${link}\n${pageContent}`;
                } else {
                  linkedDocsContent += `\n\nLinked Confluence Page (from description): ${link}\n[No matching Confluence page found for title: ${pageTitle}]`;
                }
              } else {
                linkedDocsContent += `\n\nLinked Confluence Page (from description): ${link}\n[Could not extract page title from URL]`;
              }
            } catch (error) {
              this.logger.warn(
                `Failed to fetch linked Confluence page from ${link}: ${error.message}`,
              );
            }
          } else if (
            link.match(/docs|wiki|notion|google.com\/docs|dropbox.com\/s/)
          ) {
            // Placeholder for other doc types
            linkedDocsContent += `\n\nLinked Document: ${link}\n[Fetching for this doc type not implemented]`;
          }
        }
      }
      console.log({ linkedDocsContent });
      // Combine content
      const fullContent = ticketContent + confluenceContent + linkedDocsContent;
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
      await this.vectorDbService.upsertDocuments(
        ids,
        contents,
        embeddings,
        metadatas,
      );

      this.logger.log(
        `Processed ticket ${ticket.ticketKey}: ${chunks.length} chunks created`,
      );
      return chunks.length;
    } catch (error) {
      this.logger.error(
        `Error processing ticket ${ticket.ticketKey}:`,
        error.message,
      );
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
