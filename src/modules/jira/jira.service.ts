import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export interface JiraTicket {
  ticketKey: string;
  summary: string;
  description: string;
  updated: string;
  url: string;
}

@Injectable()
export class JiraService {
  private readonly logger = new Logger(JiraService.name);
  private readonly baseUrl: string;
  private readonly email: string;
  private readonly apiToken: string;

  constructor(private configService: ConfigService) {
    const baseUrl = this.configService.get<string>('JIRA_BASE_URL');
    const email = this.configService.get<string>('JIRA_EMAIL');
    const apiToken = this.configService.get<string>('JIRA_API_TOKEN');

    if (!baseUrl || !email || !apiToken) {
      throw new Error('Jira configuration is incomplete');
    }

    this.baseUrl = baseUrl;
    this.email = email;
    this.apiToken = apiToken;
  }

  async fetchUpdatedTickets(sinceDate: Date): Promise<JiraTicket[]> {
    try {
      const jql = `updated >= "${sinceDate.toISOString().split('T')[0]}" ORDER BY updated DESC`;
      
      const response = await axios.get(`${this.baseUrl}/rest/api/3/search`, {
        params: {
          jql,
          maxResults: 100,
          fields: 'summary,description,updated,key',
        },
        auth: {
          username: this.email,
          password: this.apiToken,
        },
      });
      const tickets: JiraTicket[] = response.data.issues.map((issue: any) => ({ 
        ticketKey: issue.key,
        summary: issue.fields.summary || '',
        description: this.extractDescription(issue.fields.description),
        updated: issue.fields.updated,
        url: `${this.baseUrl}/browse/${issue.key}`,
      }));

      this.logger.log(`Fetched ${tickets.length} updated tickets from Jira`);
      return tickets;
    } catch (error) {
      this.logger.error('Error fetching Jira tickets:', error.message);
      throw new Error(`Failed to fetch Jira tickets: ${error.message}`);
    }
  }

  private extractDescription(description: any): string {
    if (!description) return '';

    // Handle Atlassian Document Format (ADF)
    if (description.content) {
      return this.extractTextFromADF(description.content);
    }

    // Handle plain text
    if (typeof description === 'string') {
      return description;
    }

    return '';
  }

  private extractTextFromADF(content: any[]): string {
    let text = '';

    function extract(node: any): string {
      let result = '';
      if (!node) return result;
      if (Array.isArray(node)) {
        for (const n of node) {
          result += extract(n);
        }
        return result;
      }
      if (node.type === 'text' && node.text) {
        result += node.text;
        if (node.marks && Array.isArray(node.marks)) {
          for (const mark of node.marks) {
            if (mark.type === 'link' && mark.attrs && mark.attrs.href) {
              result += ` (${mark.attrs.href})`;
            }
          }
        }
      }
      if (node.content) {
        result += extract(node.content);
      }
      if (node.type === 'paragraph' || node.type === 'listItem') {
        result += '\n';
      }
      return result;
    }

    text = extract(content);
    return text.trim();
  }
}
