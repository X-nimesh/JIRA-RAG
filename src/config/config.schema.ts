import { z } from 'zod';

export const configSchema = z.object({
  PORT: z.string().default('3000'),
  
  // Jira Configuration
  JIRA_BASE_URL: z.string().url(),
  JIRA_EMAIL: z.string().email(),
  JIRA_API_TOKEN: z.string().min(1),
  
  // Confluence Configuration
  CONFLUENCE_BASE_URL: z.string().url(),
  CONFLUENCE_EMAIL: z.string().email(),
  CONFLUENCE_API_TOKEN: z.string().min(1),
  
  // OpenAI Configuration
  OPENAI_API_KEY: z.string().min(1),
  
  // ChromaDB Configuration
  CHROMA_URL: z.string().url().default('http://localhost:8000'),
  COLLECTION_NAME: z.string().default('jira_confluence_chunks'),
  
  // LLM Configuration
  LLM_PROVIDER: z.enum(['local', 'openai']).default('local'),
  LLAMA_API_URL: z.string().url().default('http://localhost:11434/api/generate'),
  LLAMA_MODEL: z.string().default('llama3:8b'),
});

export type ConfigSchema = z.infer<typeof configSchema>;
