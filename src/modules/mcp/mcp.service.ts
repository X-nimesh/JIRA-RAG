import { Injectable } from '@nestjs/common';
import { JiraService } from '../jira/jira.service';
import { ConfluenceService } from '../confluence/confluence.service';

@Injectable()
export class McpService {
  constructor(
    private readonly jiraService: JiraService,
    private readonly confluenceService: ConfluenceService,
  ) {}

  requiresRealtime(query: string): boolean {
    return /ticket|file|live|now|current/i.test(query);
  }

  async query(
    query: string,
  ): Promise<Array<{ content: string; source: string }>> {
    const results: Array<{ content: string; source: string }> = [];

    try {
      // Fetch Jira tickets
      const tickets = await this.jiraService.fetchUpdatedTickets(new Date(0));
      const matchingTickets = tickets.filter(
        (t) =>
          t.ticketKey.toLowerCase().includes(query.toLowerCase()) ||
          t.summary.toLowerCase().includes(query.toLowerCase()),
      );

      for (const ticket of matchingTickets) {
        results.push({
          content: `Jira Ticket: ${ticket.ticketKey}\nSummary: ${ticket.summary}\nDescription: ${ticket.description}`,
          source: `jira:${ticket.ticketKey}`,
        });

        // 🔗 Extract Confluence page links from description
        const links = this.extractConfluenceLinks(ticket.description);

        for (const link of links) {
          try {
            const pageId = this.extractPageIdFromUrl(link);
            if (pageId) {
              const pageContent =
                await this.confluenceService.fetchPageContent(pageId);
              results.push({
                content: `Confluence Page from Jira: ${link}\n${pageContent}`,
                source: `confluence:${pageId}`,
              });
            }
          } catch (err: any) {
            results.push({
              content: `Error fetching Confluence page from link ${link}: ${err.message}`,
              source: `confluence:error`,
            });
          }
        }
      }
    } catch (err: any) {
      results.push({
        content: `Error querying Jira: ${err.message}`,
        source: 'jira:error',
      });
    }

    return results;
  }

  /**
   * Extracts Confluence links from text
   */
  private extractConfluenceLinks(text: string): string[] {
    if (!text) return [];
    const regex = /(https:\/\/[^\s]+atlassian\.net\/wiki[^\s]+)/g;
    return text.match(regex) || [];
  }

  /**
   * Extracts pageId from a Confluence URL
   * Example: /wiki/spaces/KEY/pages/123456789/Page+Title → 123456789
   */
  private extractPageIdFromUrl(url: string): string | null {
    const match = url.match(/\/pages\/(\d+)/);
    return match ? match[1] : null;
  }
}
