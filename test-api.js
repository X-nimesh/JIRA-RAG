const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testEndpoints() {
  console.log('🧪 Testing RAG System API Endpoints...\n');

  try {
    // Test health endpoint
    console.log('1. Testing health endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);
    console.log(`🤖 LLM Provider: ${healthResponse.data.llm.provider}`);
    console.log(`🔗 LLM Connected: ${healthResponse.data.llm.connected ? '✅' : '❌'}`);
    console.log('');

    // Test ingestion stats
    console.log('2. Testing ingestion stats...');
    const statsResponse = await axios.get(`${BASE_URL}/ingestion/stats`);
    console.log('✅ Ingestion stats:', statsResponse.data);
    console.log('');

    // Test query endpoint (will fail without proper setup, but tests the endpoint)
    console.log('3. Testing query endpoint...');
    try {
      const queryResponse = await axios.post(`${BASE_URL}/query`, {
        question: 'What is this system about?',
        limit: 3
      });
      console.log('✅ Query response:', queryResponse.data);
    } catch (error) {
      console.log('⚠️  Query endpoint test failed (expected without proper setup):', error.response?.data?.error || error.message);
    }
    console.log('');

    console.log('🎉 Basic API tests completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Set up your .env file with proper credentials');
    console.log('2. Start ChromaDB: docker run -p 8000:8000 chromadb/chroma');
    console.log('3. Start Ollama: ollama serve');
    console.log('4. Pull LLaMA model: ollama pull llama3:8b');
    console.log('5. Test with real data!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure the application is running: npm run start:dev');
    }
  }
}

testEndpoints();
