# 📚 Swagger API Documentation

## Overview

The RAG System API provides a complete REST interface for ingesting Jira tickets and Confluence pages, and querying the system using Retrieval-Augmented Generation.

**Swagger UI**: http://localhost:3000/api

## Authentication

Currently, the API uses API keys configured in environment variables:
- Jira API token for Jira endpoints
- Confluence API token for Confluence endpoints
- OpenAI API key for embeddings

## Endpoints

### Health Check

#### `GET /health`
Returns the health status of the application and LLM provider connection.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "llm": {
    "provider": "local",
    "connected": true
  }
}
```

### Ingestion Endpoints

#### `GET /ingestion/stats`
Returns statistics about the ingestion process and vector store.

**Response:**
```json
{
  "lastRun": "2024-01-15T10:30:00.000Z",
  "totalDocuments": 150,
  "collectionName": "jira_confluence_chunks"
}
```

#### `POST /ingestion/ticket/{ticketKey}`
Ingests a specific Jira ticket and its related Confluence pages.

**Parameters:**
- `ticketKey` (path): Jira ticket key (e.g., PROJ-123)

**Response:**
```json
{
  "message": "Successfully ingested ticket: PROJ-123"
}
```

#### `POST /ingestion/manual`
Triggers manual ingestion of all updated tickets since the last run.

**Response:**
```json
{
  "message": "Manual ingestion completed"
}
```

### Query Endpoints

#### `POST /query`
General RAG query with optional ticket filtering.

**Request Body:**
```json
{
  "question": "What are the main features of the authentication system?",
  "ticketId": "PROJ-123",
  "limit": 5
}
```

**Response:**
```json
{
  "answer": "Based on the provided context, the authentication system includes...",
  "sources": [
    {
      "id": "PROJ-123_chunk_0",
      "content": "The authentication system provides...",
      "metadata": {
        "source": "jira_ticket",
        "ticket_id": "PROJ-123"
      },
      "distance": 0.123
    }
  ],
  "question": "What are the main features of the authentication system?",
  "ticketId": "PROJ-123"
}
```

#### `POST /query/ticket`
Query specifically about a Jira ticket.

**Request Body:**
```json
{
  "ticketId": "PROJ-123",
  "question": "What are the acceptance criteria for this ticket?"
}
```

#### `POST /query/general`
General knowledge query across all ingested content.

**Request Body:**
```json
{
  "question": "What documentation exists about API authentication?"
}
```

## Data Models

### QueryRequestDto
```typescript
{
  question: string;        // Required: The question to ask
  ticketId?: string;      // Optional: Filter to specific ticket
  limit?: number;         // Optional: Number of results (1-20, default: 5)
}
```

### QueryResponseDto
```typescript
{
  answer: string;         // Generated answer
  sources: Source[];      // Source documents used
  question: string;       // Original question
  ticketId?: string;      // Ticket ID if applicable
}
```

### Source
```typescript
{
  id: string;             // Document ID
  content: string;        // Document content
  metadata: object;       // Document metadata
  distance: number;       // Similarity score
}
```

## Error Responses

### Validation Errors (400)
```json
{
  "statusCode": 400,
  "message": ["question should not be empty", "limit must not be greater than 20"],
  "error": "Bad Request"
}
```

### Not Found (404)
```json
{
  "statusCode": 404,
  "message": "Ticket not found in vector store",
  "error": "Not Found"
}
```

### Internal Server Error (500)
```json
{
  "statusCode": 500,
  "message": "Failed to generate embedding: Invalid API key",
  "error": "Internal Server Error"
}
```

## Usage Examples

### cURL Examples

#### Health Check
```bash
curl -X GET http://localhost:3000/health
```

#### Ingest a Ticket
```bash
curl -X POST http://localhost:3000/ingestion/ticket/PROJ-123
```

#### Query the System
```bash
curl -X POST http://localhost:3000/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What are the main features?",
    "limit": 5
  }'
```

#### Ticket-Specific Query
```bash
curl -X POST http://localhost:3000/query/ticket \
  -H "Content-Type: application/json" \
  -d '{
    "ticketId": "PROJ-123",
    "question": "What are the acceptance criteria?"
  }'
```

### JavaScript/Node.js Examples

#### Using axios
```javascript
const axios = require('axios');

// Health check
const health = await axios.get('http://localhost:3000/health');

// Query the system
const response = await axios.post('http://localhost:3000/query', {
  question: 'What are the main features?',
  limit: 5
});

console.log(response.data.answer);
```

#### Using fetch
```javascript
// Health check
const health = await fetch('http://localhost:3000/health');
const healthData = await health.json();

// Query the system
const response = await fetch('http://localhost:3000/query', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    question: 'What are the main features?',
    limit: 5
  })
});

const data = await response.json();
console.log(data.answer);
```

## Rate Limiting

Currently, no rate limiting is implemented. Consider implementing rate limiting for production use.

## Monitoring

### Health Checks
- Application health: `GET /health`
- Ingestion stats: `GET /ingestion/stats`

### Logs
The application provides detailed logging for:
- Ingestion processes
- Query processing
- Error handling
- LLM provider status

## Troubleshooting

### Common Issues

1. **LLM Connection Failed**
   - Check if Ollama is running: `ollama serve`
   - Verify model is pulled: `ollama list`

2. **ChromaDB Connection Failed**
   - Ensure ChromaDB is running: `docker ps | grep chroma`
   - Check ChromaDB logs

3. **Validation Errors**
   - Ensure request body matches DTO schemas
   - Check field types and constraints

4. **API Key Errors**
   - Verify environment variables are set correctly
   - Check API key permissions and quotas

### Debug Mode

Enable debug logging by setting the log level in your environment:
```bash
LOG_LEVEL=debug npm run start:dev
```
