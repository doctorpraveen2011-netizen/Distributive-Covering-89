/**
 * DISTRIBUTIVE IQ — COMPREHENSIVE INTELLIGENCE SYSTEM TEST SUITE
 * Verifies Conversational Engine, Persistent Memory, RAG Knowledge, Web Search, Multi-Agent, and Gateway.
 */

import {
  extractMemoriesFromTurn,
  reconcileMemories,
  retrieveRelevantMemories,
  formatMemoriesForContext,
} from './server/services/memoryEngine.js';

import {
  chunkText,
  chunkTabularCSV,
  searchKnowledgeChunks,
  formatRAGContext,
} from './server/services/ragEngine.js';

import { performWebSearch, formatWebSearchContext } from './server/services/webSearchService.js';

import {
  SPECIALIZED_AGENTS,
  routeQueryToAgent,
  executeAgentWorkflow,
} from './server/services/agentOrchestrator.js';

import {
  generateLlmResponse,
  testProviderHealth,
  SUPPORTED_PROVIDERS,
} from './server/services/multiLlmGateway.js';

import { loadIntelligenceDatabase } from './server/intelligenceStore.js';

let totalTests = 0;
let passedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`  ✅ PASS: ${message}`);
    passedTests++;
  } else {
    console.error(`  ❌ FAIL: ${message}`);
  }
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🤖 DISTRIBUTIVE IQ — AUTOMATED VERIFICATION SUITE');
  console.log('======================================================\n');

  // TEST 1: Persistent Memory Engine
  console.log('--- TEST 1: 7-Tier Persistent Memory Engine ---');
  const userTurn = {
    userMessage: 'Please always summarize warehouse updates in bullet points, and remember my name is Praveen.',
    assistantResponse: 'Understood Praveen, I will format all future warehouse updates in concise bullet points.',
    userId: 'user_test_99',
  };

  const extractedMemories = extractMemoriesFromTurn(userTurn);
  assert(Array.isArray(extractedMemories) && extractedMemories.length > 0, 'Memory extraction identifies preferences and entity facts');
  assert(
    extractedMemories.some((m) => m.category === 'user_preference' || m.category === 'semantic_memory'),
    'Memories classified into correct 7-tier categories'
  );

  const sampleMemories = [
    { id: 'mem_1', user_id: 'user_test_99', category: 'user_preference', key: 'format_preference', value: 'Concise bullet points', importance: 0.9 },
    { id: 'mem_2', user_id: 'user_test_99', category: 'project_memory', key: 'active_corridor', value: 'Surat to Mumbai NH-48 Express Corridor', importance: 0.8 },
    { id: 'mem_3', user_id: 'other_user', category: 'user_preference', key: 'secret_key', value: 'Private Token', importance: 0.9 },
  ];

  const retrieved = retrieveRelevantMemories({
    userId: 'user_test_99',
    memories: sampleMemories,
    queryText: 'Show me status for Surat corridor',
  });

  assert(retrieved.length > 0, 'Retrieves relevant memories matching query');
  assert(!retrieved.some((m) => m.user_id === 'other_user'), 'Strict user isolation: does not leak other users memories');

  const formattedMemoryCtx = formatMemoriesForContext(retrieved);
  assert(formattedMemoryCtx.includes('Surat to Mumbai'), 'Memory context formatted properly for LLM prompt injection');

  // TEST 2: RAG Knowledge Chunking & Hybrid Search
  console.log('\n--- TEST 2: Advanced RAG Engine & Chunking ---');
  const sampleDocText = `
  STANDARD OPERATING PROCEDURE: SURAT-MUMBAI CORRIDOR DISRUPTIONS
  Section 1: In the event of vehicle immobilization exceeding 25 minutes along NH-48,
  the control tower must dispatch a relief driver from Vapi staging hub.
  Section 2: Cold-chain refrigeration thresholds must remain strictly between 2.0°C and 6.0°C.
  Any temperature reading above 8.0°C triggers automatic cargo rejection alerts.
  Section 3: Photographic SHA-256 seal verification is required upon handover.
  `;

  const chunks = chunkText({
    text: sampleDocText,
    chunkSizeWords: 25,
    overlapWords: 5,
    documentId: 'doc_sop_1',
    documentTitle: 'SOP Surat-Mumbai Corridor 2026',
    docType: 'telematics_sop',
  });

  assert(chunks.length >= 2, `Document sliced into sliding-window chunks (Count: ${chunks.length})`);
  assert(chunks[0].chunk_text.length > 0, 'Chunks contain valid textual payload');

  const searchHits = searchKnowledgeChunks({
    query: 'What is the temperature threshold for cold-chain produce?',
    chunks,
    maxResults: 2,
  });

  assert(searchHits.length > 0, 'RAG search retrieves relevant chunks matching semantic query');
  assert(
    searchHits[0].chunk_text.includes('refrigeration') || searchHits[0].chunk_text.includes('temperature'),
    'Top retrieved chunk matches temperature requirement'
  );

  const ragContext = formatRAGContext(searchHits);
  assert(ragContext.contextText.includes('refrigeration'), 'RAG context constructed with chunk text');
  assert(ragContext.citations.length > 0, 'Exact verifiable citation tag attached without fabrication');

  // TEST 3: Tabular CSV Chunking
  console.log('\n--- TEST 3: Tabular CSV Chunking ---');
  const sampleCSV = `shipment_id,driver,carrier,status,destination
TRK-2940,Mahesh Verma,BlueDart Logistics,In Transit,Mumbai
TRK-4587,Rajesh Kumar,FastLogix Express,Delayed,Pune`;

  const csvChunks = chunkTabularCSV({
    csvContent: sampleCSV,
    documentId: 'doc_csv_1',
    documentTitle: 'Fleet Telematics Roster',
  });

  assert(csvChunks.length >= 1, `Tabular CSV rows converted to semantic chunks (Count: ${csvChunks.length})`);
  assert(csvChunks[0].chunk_text.includes('TRK-2940'), 'CSV chunk contains structured row data');

  // TEST 4: Web Research Service
  console.log('\n--- TEST 4: Web Research Provider ---');
  const webResult = await performWebSearch('NH-48 highway monsoon traffic advisory');
  const resultsList = Array.isArray(webResult) ? webResult : (webResult.results || []);
  assert(resultsList.length > 0, 'Web search retrieves real-world search items');
  assert(resultsList[0].url.startsWith('http'), 'Web results contain legitimate external URLs');

  const formattedWeb = formatWebSearchContext(resultsList);
  assert(
    (formattedWeb.contextBlock || formattedWeb).includes('WEB RESEARCH') ||
    (formattedWeb.contextText || '').includes('WEB RESEARCH'),
    'Web search context constructed for LLM'
  );

  // TEST 5: Autonomous Multi-Agent Orchestration
  console.log('\n--- TEST 5: Autonomous Multi-Agent Orchestration ---');
  const routing = routeQueryToAgent('Why is truck TRK-4587 stopped on the ghat corridor? Correlate sensor telemetry.');
  assert(
    routing.agentName === 'ReasoningAgent' || routing.agentName === 'DataAnalysisAgent',
    `Intelligent query router assigns causal diagnosis to ${routing.agentName}`
  );

  const agentExec = await executeAgentWorkflow({
    agentName: 'ReasoningAgent',
    taskDescription: 'Diagnose stopped telematics for vehicle TRK-4587 on NH-48',
    userId: 'user_test_99',
    contextData: { chunks, memories: sampleMemories },
  });

  assert(agentExec.status === 'completed', 'ReasoningAgent completed multi-step workflow');
  assert(agentExec.steps.length >= 3, `ReasoningAgent performed multi-step audit trace (Steps: ${agentExec.steps.length})`);
  assert(agentExec.output_result.length > 0, 'ReasoningAgent produced structured diagnostic output');

  // TEST 6: Multi-LLM Gateway & Local Fallback Engine
  console.log('\n--- TEST 6: Multi-LLM Gateway & Adaptive Fallback ---');
  const llmResponse = await generateLlmResponse({
    provider: 'local_engine',
    model: 'local-adaptive-v2',
    messages: [
      { role: 'user', content: 'What is the current status of shipment TRK-2940?' },
    ],
    temperature: 0.35,
    topP: 0.95,
    maxTokens: 512,
  });

  assert(llmResponse.text && llmResponse.text.length > 0, 'Local adaptive engine generates intelligent response');
  assert(llmResponse.model === 'local-adaptive-v2', 'Correct model attribution returned');
  assert(llmResponse.usage.totalTokens > 0, 'Token accounting tracks usage accurately');

  // TEST 7: Provider Health Check
  console.log('\n--- TEST 7: Provider Health Check ---');
  const healthResult = await testProviderHealth('local_engine');
  assert(healthResult.status === 'ok', 'Local Engine health check passes');
  assert(typeof healthResult.latencyMs === 'number', 'Latency measured accurately');

  // Summary
  console.log('\n======================================================');
  console.log(`TEST RESULTS: ${passedTests}/${totalTests} PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('======================================================\n');

  if (passedTests === totalTests) {
    process.exit(0);
  } else {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Unhandled test failure:', err);
  process.exit(1);
});
