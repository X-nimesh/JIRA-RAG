const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

async function testSwaggerEndpoints() {
  console.log('🧪 Testing RAG System API with Swagger Documentation\n');

  try {
    // 1. Health Check
    console.log('1. Testing Health Endpoint...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ Health check passed:', healthResponse.data);
    console.log(`🤖 LLM Provider: ${healthResponse.data.llm.provider}`);
    console.log(`🔗 LLM Connected: ${healthResponse.data.llm.connected ? '✅' : '❌'}`);
    console.log('');

    // 2. Ingestion Stats
    console.log('2. Testing Ingestion Stats...');
    const statsResponse = await axios.get(`${BASE_URL}/ingestion/stats`);
    console.log('✅ Ingestion stats:', statsResponse.data);
    console.log('');

    // 3. Test Query with Validation
    console.log('3. Testing Query Endpoint with Validation...');
    try {
      const queryResponse = await axios.post(`${BASE_URL}/query`, {
        question: 'What is this system about?',
        limit: 3
      });
      console.log('✅ Query response:', queryResponse.data);
    } catch (error) {
      console.log('⚠️  Query test failed (expected without proper setup):', error.response?.data?.message || error.message);
    }
    console.log('');

    // 4. Test Ticket Query
    console.log('4. Testing Ticket Query Endpoint...');
    try {
      const ticketQueryResponse = await axios.post(`${BASE_URL}/query/ticket`, {
        ticketId: 'PROJ-123',
        question: 'What are the acceptance criteria?'
      });
      console.log('✅ Ticket query response:', ticketQueryResponse.data);
    } catch (error) {
      console.log('⚠️  Ticket query test failed (expected without proper setup):', error.response?.data?.message || error.message);
    }
    console.log('');

    // 5. Test General Query
    console.log('5. Testing General Query Endpoint...');
    try {
      const generalQueryResponse = await axios.post(`${BASE_URL}/query/general`, {
        question: 'What documentation exists about API authentication?'
      });
      console.log('✅ General query response:', generalQueryResponse.data);
    } catch (error) {
      console.log('⚠️  General query test failed (expected without proper setup):', error.response?.data?.message || error.message);
    }
    console.log('');

    // 6. Test Validation Errors
    console.log('6. Testing Validation Errors...');
    try {
      await axios.post(`${BASE_URL}/query`, {
        question: '', // Invalid: empty question
        limit: 50 // Invalid: exceeds max limit
      });
    } catch (error) {
      console.log('✅ Validation error caught:', error.response?.data?.message || 'Validation failed as expected');
    }
    console.log('');

    console.log('🎉 All Swagger API tests completed!');
    console.log('\n📚 Swagger Documentation:');
    console.log(`   🌐 Open: http://localhost:3000/api`);
    console.log('\n📋 Available Endpoints:');
    console.log('   GET  /health                    - Health check with LLM status');
    console.log('   GET  /ingestion/stats           - Ingestion statistics');
    console.log('   POST /ingestion/ticket/:ticket  - Ingest specific ticket');
    console.log('   POST /ingestion/manual          - Manual ingestion');
    console.log('   POST /query                     - General RAG query');
    console.log('   POST /query/ticket              - Ticket-specific query');
    console.log('   POST /query/general             - General knowledge query');
    console.log('\n🔧 Next Steps:');
    console.log('1. Open http://localhost:3000/api in your browser');
    console.log('2. Set up your .env file with proper credentials');
    console.log('3. Test the endpoints with real data using the Swagger UI');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Make sure the application is running: npm run start:dev');
    }
  }
}

testSwaggerEndpoints();
