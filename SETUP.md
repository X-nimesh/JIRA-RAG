# 🚀 RAG System Setup Guide

## Quick Start

### 1. Prerequisites Installation

#### Install LLM Provider

**Option A: Local LLaMA 8B (Recommended)**
```bash
# Install Ollama
curl -fsSL https://ollama.ai/install.sh | sh

# Pull LLaMA 8B model
ollama pull llama3:8b

# Start Ollama server
ollama serve
```

**Option B: OpenAI GPT**
```bash
# No installation needed, just ensure OPENAI_API_KEY is set in .env
```

#### Install ChromaDB
```bash
# Using Docker (recommended)
docker run -p 8000:8000 chromadb/chroma

# Or install locally
pip install chromadb
chroma run --host localhost --port 8000
```

### 2. Environment Configuration

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your credentials
nano .env
```

Required environment variables:
- `JIRA_BASE_URL`: Your Atlassian Cloud URL
- `JIRA_EMAIL`: Your Jira email
- `JIRA_API_TOKEN`: Your Jira API token
- `CONFLUENCE_EMAIL`: Your Confluence email (usually same as Jira)
- `CONFLUENCE_API_TOKEN`: Your Confluence API token
- `OPENAI_API_KEY`: Your OpenAI API key
- `LLM_PROVIDER`: Choose 'local' (LLaMA) or 'openai' (GPT)

### 3. Start the Application

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Start in development mode
npm run start:dev
```

### 4. Test the Setup

```bash
# Run the test script
node test-api.js
```

## API Usage Examples

### Manual Ingestion
```bash
# Ingest a specific ticket
curl -X POST http://localhost:3000/ingestion/ticket/PROJ-123

# Manual ingestion of all updated tickets
curl -X POST http://localhost:3000/ingestion/manual
```

### Querying
```bash
# General query
curl -X POST http://localhost:3000/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What are the main features of the authentication system?",
    "limit": 5
  }'

# Ticket-specific query
curl -X POST http://localhost:3000/query/ticket \
  -H "Content-Type: application/json" \
  -d '{
    "ticketId": "PROJ-123",
    "question": "What are the acceptance criteria?"
  }'
```

## Troubleshooting

### Common Issues

1. **ChromaDB Connection Error**
   ```bash
   # Check if ChromaDB is running
   curl http://localhost:8000/api/v1/heartbeat
   ```

2. **Ollama Connection Error**
   ```bash
   # Check if Ollama is running
   curl http://localhost:11434/api/tags
   ```

3. **Jira/Confluence API Errors**
   - Verify API tokens in Atlassian account settings
   - Check if user has proper permissions
   - Ensure base URLs are correct

4. **OpenAI API Errors**
   - Verify API key is valid
   - Check billing and rate limits

### Logs and Debugging

The application provides detailed logging:
- Ingestion logs show processed tickets and chunks
- Query logs show search results and response generation
- Error logs include stack traces and context

## Production Deployment

### Environment Variables
- Use proper secrets management
- Set `NODE_ENV=production`
- Configure proper logging levels

### Performance Optimization
- Use connection pooling for ChromaDB
- Implement caching for embeddings
- Monitor API rate limits

### Security
- Use HTTPS in production
- Implement rate limiting
- Regular security updates
- Monitor API usage and costs

## Monitoring

### Health Checks
- Application: `GET /health`
- Ingestion stats: `GET /ingestion/stats`

### Metrics to Monitor
- Number of documents in vector store
- Ingestion frequency and success rate
- Query response times
- Embedding generation costs
- API usage patterns

## Support

For issues and questions:
1. Check the logs for error details
2. Verify all prerequisites are running
3. Test individual components
4. Review the README.md for detailed documentation
