export const CONFIG_CONSTANTS = {
  APP_NAME: 'RAG System',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'Retrieval-Augmented Generation system for Jira and Confluence integration',
  
  // API Constants
  API_PREFIX: '',
  API_VERSION: 'v1',
  
  // Default Values
  DEFAULT_PORT: 3000,
  DEFAULT_CHUNK_SIZE: 500,
  DEFAULT_CHUNK_OVERLAP: 50,
  DEFAULT_SEARCH_LIMIT: 5,
  MAX_SEARCH_LIMIT: 20,
  
  // LLM Models
  DEFAULT_LLM_MODEL: 'llama3:8b',
  DEFAULT_EMBEDDING_MODEL: 'text-embedding-3-small',
  
  // Collection Names
  DEFAULT_COLLECTION_NAME: 'jira_confluence_chunks',
  
  // URLs
  DEFAULT_CHROMA_URL: 'http://localhost:8000',
  DEFAULT_OLLAMA_URL: 'http://localhost:11434/api/generate',
} as const;
