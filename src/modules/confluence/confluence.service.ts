import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class ConfluenceService {
  private readonly logger = new Logger(ConfluenceService.name);
  private readonly baseUrl: string;
  private readonly email: string;
  private readonly apiToken: string;

  constructor(private configService: ConfigService) {
    const baseUrl = this.configService.get<string>('CONFLUENCE_BASE_URL');
    const email = this.configService.get<string>('CONFLUENCE_EMAIL');
    const apiToken = this.configService.get<string>('CONFLUENCE_API_TOKEN');

    if (!baseUrl || !email || !apiToken) {
      throw new Error('Confluence configuration is incomplete');
    }

    this.baseUrl = baseUrl;
    this.email = email;
    this.apiToken = apiToken;
  }

  async fetchPageContent(pageId: string): Promise<string> {
    try {
      const response = await axios.get(`${this.baseUrl}/rest/api/content/${pageId}`, {
        params: {
          expand: 'body.storage',
        },
        auth: {
          username: this.email,
          password: this.apiToken,
        },
      });

      const content = response.data.body?.storage?.value || '';
      return this.convertHtmlToText(content);
    } catch (error) {
      this.logger.error(`Error fetching Confluence page ${pageId}:`, error.message);
      throw new Error(`Failed to fetch Confluence page: ${error.message}`);
    }
  }

  async searchPages(query: string): Promise<Array<{ id: string; title: string; url: string }>> {
    try {
      const response = await axios.get(`${this.baseUrl}/rest/api/content/search`, {
        params: {
          cql: `text ~ "${query}"`,
          limit: 10,
        },
        auth: {
          username: this.email,
          password: this.apiToken,
        },
      });

      return response.data.results.map((page: any) => ({
        id: page.id,
        title: page.title,
        url: `${this.baseUrl}/pages/viewpage.action?pageId=${page.id}`,
      }));
    } catch (error) {
      this.logger.error('Error searching Confluence pages:', error.message);
      throw new Error(`Failed to search Confluence pages: ${error.message}`);
    }
  }

  private convertHtmlToText(html: string): string {
    // Simple HTML to text conversion
    return html
      .replace(/<[^>]*>/g, '') // Remove HTML tags
      .replace(/&nbsp;/g, ' ') // Replace &nbsp; with space
      .replace(/&amp;/g, '&') // Replace &amp; with &
      .replace(/&lt;/g, '<') // Replace &lt; with <
      .replace(/&gt;/g, '>') // Replace &gt; with >
      .replace(/&quot;/g, '"') // Replace &quot; with "
      .replace(/\s+/g, ' ') // Replace multiple spaces with single space
      .trim();
  }
}
