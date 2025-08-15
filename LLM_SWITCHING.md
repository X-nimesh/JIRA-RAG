# 🔄 LLM Provider Switching Guide

This guide shows you how to switch between local LLaMA and OpenAI GPT models.

## Quick Switch

### Using Local LLaMA (Default)
```env
# .env file
LLM_PROVIDER=local
LLAMA_API_URL=http://localhost:11434/api/generate
LLAMA_MODEL=llama3:8b
```

### Using OpenAI GPT
```env
# .env file
LLM_PROVIDER=openai
OPENAI_API_KEY=your-openai-api-key
```

## Detailed Configuration

### Local LLaMA Setup
1. **Install Ollama**:
   ```bash
   curl -fsSL https://ollama.ai/install.sh | sh
   ```

2. **Pull the model**:
   ```bash
   ollama pull llama3:8b
   ```

3. **Start Ollama server**:
   ```bash
   ollama serve
   ```

4. **Configure environment**:
   ```env
   LLM_PROVIDER=local
   LLAMA_API_URL=http://localhost:11434/api/generate
   LLAMA_MODEL=llama3:8b
   ```

### OpenAI GPT Setup
1. **Get API key** from [OpenAI Platform](https://platform.openai.com/api-keys)

2. **Configure environment**:
   ```env
   LLM_PROVIDER=openai
   OPENAI_API_KEY=sk-your-api-key-here
   ```

## Testing the Configuration

### Health Check
```bash
curl http://localhost:3000/health
```

Expected response:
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

### Test Query
```bash
curl -X POST http://localhost:3000/query \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is this system about?",
    "limit": 3
  }'
```

## Provider Comparison

| Feature | Local LLaMA | OpenAI GPT |
|---------|-------------|------------|
| **Cost** | Free | Pay per token |
| **Privacy** | 100% local | Data sent to OpenAI |
| **Speed** | Slower (depends on hardware) | Fast |
| **Quality** | Good | Excellent |
| **Setup** | Requires Ollama installation | Just API key |
| **Offline** | ✅ Yes | ❌ No |

## Troubleshooting

### Local LLaMA Issues
```bash
# Check if Ollama is running
curl http://localhost:11434/api/tags

# Check available models
ollama list

# Restart Ollama
ollama serve
```

### OpenAI Issues
```bash
# Test API key
curl -H "Authorization: Bearer YOUR_API_KEY" \
  https://api.openai.com/v1/models
```

### Switch Between Providers
1. Update `.env` file
2. Restart the application: `npm run start:dev`
3. Check health endpoint to verify connection

## Performance Tips

### Local LLaMA
- Use GPU if available: `OLLAMA_HOST=0.0.0.0:11434`
- Adjust model parameters in `llm.service.ts`
- Consider using smaller models for faster responses

### OpenAI
- Use appropriate model (gpt-3.5-turbo for cost, gpt-4 for quality)
- Monitor API usage and costs
- Implement caching for repeated queries
