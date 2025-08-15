# NestJS RAG System for Jira & Confluence

A complete Retrieval-Augmented Generation (RAG) system built with NestJS that integrates with Jira and Confluence APIs, uses OpenAI embeddings, ChromaDB for vector storage, and local LLaMA 8B for answering queries.

## 🚀 Features

- **Automated Ingestion**: Hourly cron job to fetch updated Jira tickets and related Confluence pages
- **Vector Search**: OpenAI embeddings with ChromaDB for semantic search
- **Flexible LLM**: Support for both local LLaMA 8B and OpenAI GPT models
- **REST API**: Complete API for manual ingestion and querying
- **Swagger Documentation**: Interactive API documentation with validation
- **Real-time Processing**: Process tickets and pages with metadata tracking

## 📋 Prerequisites

### 1. LLM Setup

#### Option A: Local LLaMA 8B (Default)
```bash
# Install Ollama (if not already installed)
curl -fsSL https://ollama.ai/install.sh | sh

# Pull LLaMA 8B model
ollama pull llama3:8b

# Start Ollama server
ollama serve
```

#### Option B: OpenAI GPT (Alternative)
```bash
# Set LLM_PROVIDER=openai in your .env file
# Ensure OPENAI_API_KEY is configured
```

### 2. ChromaDB
```bash
# Using Docker
docker run -p 8000:8000 chromadb/chroma

# Or install locally
pip install chromadb
chroma run --host localhost --port 8000
```

### 3. Environment Setup
```bash
# Copy environment template
cp .env.example .env

# Fill in your credentials
```

## ⚙️ Configuration

Create `.env` file with the following variables:

```env
PORT=3000

# Jira Configuration
JIRA_BASE_URL=https://your-company.atlassian.net
JIRA_EMAIL=your-email@company.com
JIRA_API_TOKEN=your-jira-api-token

# Confluence Configuration
CONFLUENCE_BASE_URL=https://your-company.atlassian.net/wiki
CONFLUENCE_EMAIL=your-email@company.com
CONFLUENCE_API_TOKEN=your-confluence-api-token

# OpenAI Configuration
OPENAI_API_KEY=your-openai-api-key

# ChromaDB Configuration
CHROMA_URL=http://localhost:8000
COLLECTION_NAME=jira_confluence_chunks

# LLM Configuration
LLM_PROVIDER=local  # Options: 'local' (LLaMA) or 'openai'
LLAMA_API_URL=http://localhost:11434/api/generate
LLAMA_MODEL=llama3:8b
```

## 🛠️ Installation

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Start in development mode
npm run start:dev

# Start in production mode
npm run start:prod
```

Open `http://localhost:3000`.

### API Documentation
Access the interactive Swagger documentation at `http://localhost:3000/api`.

## 📚 API Endpoints

### Ingestion Endpoints

#### Manual Ingestion
```bash
# Ingest all updated tickets
POST /ingestion/manual

# Ingest specific ticket
POST /ingestion/ticket/{ticketKey}
```

#### Get Ingestion Stats
```bash
GET /ingestion/stats
```

### Query Endpoints

#### General Query
```bash
POST /query
Content-Type: application/json

{
  "question": "What are the main features of the new authentication system?",
  "limit": 5
}
```

#### Ticket-Specific Query
```bash
POST /query/ticket
Content-Type: application/json

{
  "ticketId": "PROJ-123",
  "question": "What are the acceptance criteria for this ticket?"
}
```

#### General Knowledge Query
```bash
POST /query/general
Content-Type: application/json

{
  "question": "What documentation exists about API authentication?"
}
```

## 🔄 How It Works

### 1. Ingestion Process
- **Scheduled**: Runs every hour via cron job
- **Manual**: Trigger via API endpoints
- **Jira Integration**: Fetches updated tickets using JQL
- **Confluence Integration**: Searches for related pages using CQL
- **Text Processing**: Splits content into 500-token chunks with 50-token overlap
- **Embedding Generation**: Uses OpenAI text-embedding-3-small
- **Vector Storage**: Stores in ChromaDB with metadata

### 2. Query Process
- **Question Embedding**: Converts user question to vector
- **Semantic Search**: Finds similar documents in ChromaDB
- **Context Building**: Assembles relevant chunks with metadata
- **Answer Generation**: Uses LLaMA 8B to generate contextual answer
- **Source Attribution**: Returns sources with relevance scores

## 📁 Project Structure

```
src/
├── config/
│   └── config.module.ts          # Environment configuration
├── jira/
│   ├── jira.service.ts           # Jira API integration
│   └── jira.module.ts
├── confluence/
│   ├── confluence.service.ts     # Confluence API integration
│   └── confluence.module.ts
├── text-splitter/
│   ├── text-splitter.service.ts  # LangChain text chunking
│   └── text-splitter.module.ts
├── embeddings/
│   ├── embedding.service.ts      # OpenAI embeddings
│   └── embeddings.module.ts
├── vectordb/
│   ├── vectordb.service.ts       # ChromaDB operations
│   └── vectordb.module.ts
├── ingestion/
│   ├── ingestion.service.ts      # Orchestrates ingestion
│   ├── ingestion.controller.ts   # Ingestion API
│   └── ingestion.module.ts
├── query/
│   ├── query.service.ts          # RAG query processing
│   ├── query.controller.ts       # Query API
│   └── query.module.ts
├── app.module.ts                 # Main application module
└── main.ts                      # Application entry point
```

## 🔧 Development

### Running Tests
```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

### Code Quality
```bash
# Linting
npm run lint

# Formatting
npm run format
```

## 🚨 Troubleshooting

### Common Issues

1. **ChromaDB Connection Error**
   - Ensure ChromaDB is running on `http://localhost:8000`
   - Check if the collection name is correct

2. **Ollama Connection Error**
   - Verify Ollama is running: `ollama serve`
   - Check if llama3:8b model is pulled: `ollama list`

3. **Jira/Confluence API Errors**
   - Verify API tokens are valid
   - Check if the user has proper permissions
   - Ensure base URLs are correct

4. **OpenAI API Errors**
   - Verify API key is valid
   - Check rate limits and billing

### Logs
The application provides detailed logging for debugging:
- Ingestion logs show processed tickets and chunks
- Query logs show search results and response generation
- Error logs include stack traces and context

## 📈 Monitoring

### Health Checks
- Application health: `GET /health`
- Ingestion stats: `GET /ingestion/stats`
- ChromaDB info: Available in logs

### Metrics to Monitor
- Number of documents in vector store
- Ingestion frequency and success rate
- Query response times
- Embedding generation costs

## 🔒 Security Considerations

- Store API tokens securely in environment variables
- Use HTTPS in production
- Implement rate limiting for public APIs
- Monitor API usage and costs
- Regular security updates for dependencies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.
