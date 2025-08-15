import { Injectable, Logger } from '@nestjs/common';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';

@Injectable()
export class TextSplitterService {
  private readonly logger = new Logger(TextSplitterService.name);
  private readonly splitter: RecursiveCharacterTextSplitter;

  constructor() {
    this.splitter = new RecursiveCharacterTextSplitter({
      chunkSize: 500,
      chunkOverlap: 50,
      separators: ['\n\n', '\n', ' ', ''],
    });
  }

  async splitText(text: string): Promise<string[]> {
    try {
      const chunks = await this.splitter.splitText(text);
      this.logger.log(`Split text into ${chunks.length} chunks`);
      return chunks;
    } catch (error) {
      this.logger.error('Error splitting text:', error.message);
      throw new Error(`Failed to split text: ${error.message}`);
    }
  }

  async splitMultipleTexts(texts: string[]): Promise<string[]> {
    try {
      const allChunks: string[] = [];
      
      for (const text of texts) {
        const chunks = await this.splitText(text);
        allChunks.push(...chunks);
      }
      
      this.logger.log(`Split ${texts.length} texts into ${allChunks.length} total chunks`);
      return allChunks;
    } catch (error) {
      this.logger.error('Error splitting multiple texts:', error.message);
      throw new Error(`Failed to split multiple texts: ${error.message}`);
    }
  }
}
