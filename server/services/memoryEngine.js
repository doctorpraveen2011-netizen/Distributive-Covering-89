/**
 * DISTRIBUTIVE IQ — ADVANCED PERSISTENT MEMORY ENGINE
 * 7-Tier Memory Lifecycle: Extraction ➔ Validation ➔ Conflict Resolution ➔ Storage ➔ Context Injection
 */

export const MEMORY_CATEGORIES = [
  'short_term',
  'long_term',
  'episodic',
  'semantic',
  'preference',
  'project',
  'conversational',
];

/**
 * Extract candidate memories from a conversational turn
 */
export function extractMemoriesFromTurn(userTextOrTurn, assistantText, context = {}) {
  let userText = '';
  let asstText = '';
  let ctx = context;

  if (typeof userTextOrTurn === 'object' && userTextOrTurn !== null) {
    userText = userTextOrTurn.userText || userTextOrTurn.userMessage || '';
    asstText = userTextOrTurn.assistantText || userTextOrTurn.assistantResponse || '';
    ctx = userTextOrTurn.context || userTextOrTurn;
  } else {
    userText = userTextOrTurn || '';
    asstText = assistantText || '';
  }

  const extracted = [];
  const textLower = (userText || '').toLowerCase();

  // 1. User Preference & Identity Detection
  if (
    textLower.includes('prefer') ||
    textLower.includes('always') ||
    textLower.includes('bullet') ||
    textLower.includes('format as') ||
    textLower.includes('my address is') ||
    textLower.includes('i like') ||
    textLower.includes('call me') ||
    textLower.includes('name is') ||
    textLower.includes('remember')
  ) {
    if (textLower.includes('name is') || textLower.includes('call me')) {
      const nameMatch = userText.match(/(?:name is|call me)\s+([a-zA-Z]+)/i);
      const name = nameMatch ? nameMatch[1] : 'User';
      extracted.push({
        category: 'user_preference',
        key: 'user_name',
        value: name,
        memory_key: 'user_name',
        memory_value: name,
        confidence: 0.98,
        provenance: 'User explicit identity statement',
      });
    }
    if (textLower.includes('bullet') || textLower.includes('summarize') || textLower.includes('concise')) {
      extracted.push({
        category: 'user_preference',
        key: 'communication_style',
        value: 'Prefers concise bullet points for updates and summaries',
        memory_key: 'communication_style',
        memory_value: 'Prefers concise bullet points for updates and summaries',
        confidence: 0.95,
        provenance: 'User formatting preference',
      });
    } else if (textLower.includes('address') || textLower.includes('deliver to') || textLower.includes('flat')) {
      extracted.push({
        category: 'user_preference',
        key: 'preferred_delivery_address',
        value: userText.trim(),
        memory_key: 'preferred_delivery_address',
        memory_value: userText.trim(),
        confidence: 0.98,
        provenance: 'User explicit address preference statement',
      });
    } else if (textLower.includes('table') || textLower.includes('json') || textLower.includes('markdown')) {
      extracted.push({
        category: 'user_preference',
        key: 'output_format_preference',
        value: 'Prefers structured tables and JSON code blocks for data',
        memory_key: 'output_format_preference',
        memory_value: 'Prefers structured tables and JSON code blocks for data',
        confidence: 0.95,
        provenance: 'User formatting request',
      });
    } else if (extracted.length === 0) {
      extracted.push({
        category: 'user_preference',
        key: `preference_${Date.now().toString().slice(-4)}`,
        value: userText.trim(),
        memory_key: `preference_${Date.now().toString().slice(-4)}`,
        memory_value: userText.trim(),
        confidence: 0.88,
        provenance: 'User conversation turn',
      });
    }
  }

  // 2. Project & Domain Constraints
  if (
    textLower.includes('sla') ||
    textLower.includes('threshold') ||
    textLower.includes('refrigerat') ||
    textLower.includes('cold chain') ||
    textLower.includes('corridor') ||
    textLower.includes('nh-48') ||
    textLower.includes('nh-44')
  ) {
    if (textLower.includes('cold chain') || textLower.includes('temp') || textLower.includes('celsius')) {
      extracted.push({
        category: 'project',
        memory_key: 'cold_chain_regulatory_sla',
        memory_value: 'Cold-chain cargo requires constant temperature between 2°C and 8°C with zero-tilt threshold < 15°',
        confidence: 0.96,
        provenance: 'Supply chain operational parameter discussion',
      });
    }
    if (textLower.includes('nh-48') || textLower.includes('mumbai') || textLower.includes('pune')) {
      extracted.push({
        category: 'semantic',
        memory_key: 'corridor_nh48_characteristics',
        memory_value: 'NH-48 Mumbai-Pune corridor bottleneck at Khopoli Ghat is prone to seasonal monsoon waterlogging at KM 74',
        confidence: 0.95,
        provenance: 'Corridor risk analysis',
      });
    }
  }

  // 3. Episodic Event Memory
  if (
    textLower.includes('halt') ||
    textLower.includes('stopped') ||
    textLower.includes('breakdown') ||
    textLower.includes('incident') ||
    textLower.includes('driver transfer') ||
    textLower.includes('relief')
  ) {
    extracted.push({
      category: 'episodic',
      memory_key: `incident_${context.shipmentId || 'fleet'}_${new Date().toISOString().slice(0, 10)}`,
      memory_value: `Incident reported: ${userText.slice(0, 180)}`,
      confidence: 0.92,
      provenance: `Live operations interaction (Vehicle: ${context.vehicleId || 'TRK-4587'})`,
    });
  }

  // 4. Conversational / Short-Term Focus
  if (context.currentTopic) {
    extracted.push({
      category: 'conversational',
      memory_key: 'active_session_topic',
      memory_value: context.currentTopic,
      confidence: 0.85,
      provenance: 'Active session topic extraction',
    });
  }

  return extracted;
}

/**
 * Resolve conflicts & deduplicate memories against existing user store
 */
export function reconcileMemories(existingMemories = [], newCandidates = [], userId, conversationId) {
  const updatedStore = [...existingMemories];
  const now = new Date().toISOString();

  newCandidates.forEach((cand) => {
    // Check if an existing memory has the exact key or close semantic similarity
    const existingIndex = updatedStore.findIndex(
      (m) =>
        m.user_id === userId &&
        (m.memory_key.toLowerCase() === cand.memory_key.toLowerCase() ||
          (m.category === cand.category && m.memory_key.startsWith(cand.memory_key.split('_')[0])))
    );

    if (existingIndex >= 0) {
      // Memory conflict resolution: Update value, bump confidence, record update timestamp
      updatedStore[existingIndex] = {
        ...updatedStore[existingIndex],
        memory_value: cand.memory_value,
        confidence: Math.min(1.0, Math.max(updatedStore[existingIndex].confidence, cand.confidence)),
        provenance: cand.provenance || updatedStore[existingIndex].provenance,
        source_conversation_id: conversationId,
        updated_at: now,
        access_count: (updatedStore[existingIndex].access_count || 0) + 1,
      };
    } else {
      // Avoid adding redundant exact text duplicates in the same category
      const isDuplicateText = updatedStore.some(
        (m) => m.user_id === userId && m.category === cand.category && m.memory_value.trim().toLowerCase() === cand.memory_value.trim().toLowerCase()
      );

      if (!isDuplicateText) {
        updatedStore.push({
          id: `MEM-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          user_id: userId,
          category: cand.category || 'semantic',
          memory_key: cand.memory_key,
          memory_value: cand.memory_value,
          confidence: cand.confidence || 0.9,
          source_conversation_id: conversationId,
          provenance: cand.provenance || 'Extracted from conversation turn',
          access_count: 1,
          last_accessed_at: now,
          is_active: true,
          created_at: now,
          updated_at: now,
        });
      }
    }
  });

  return updatedStore;
}

/**
 * Retrieve the top relevant memories for context injection into LLM prompts
 */
export function retrieveRelevantMemories(memoriesOrObj = [], userIdParam, queryParam = '', maxResultsParam = 8) {
  let memories = [];
  let userId = userIdParam;
  let query = queryParam;
  let maxResults = maxResultsParam;

  if (typeof memoriesOrObj === 'object' && !Array.isArray(memoriesOrObj) && memoriesOrObj !== null) {
    memories = memoriesOrObj.memories || [];
    userId = memoriesOrObj.userId || userIdParam;
    query = memoriesOrObj.query || memoriesOrObj.queryText || queryParam || '';
    maxResults = memoriesOrObj.maxResults || maxResultsParam || 8;
  } else {
    memories = Array.isArray(memoriesOrObj) ? memoriesOrObj : [];
  }

  if (!memories || memories.length === 0) return [];
  const queryLower = (query || '').toLowerCase();
  const queryWords = queryLower.split(/\W+/).filter((w) => w.length > 2);

  const userMemories = memories.filter((m) => m.user_id === userId && m.is_active !== false);

  // Score each memory by relevance
  const scored = userMemories.map((m) => {
    let score = 0;

    // Category priority weighting
    if (m.category === 'preference' || m.category === 'user_preference') score += 1.5;
    if (m.category === 'project' || m.category === 'project_memory') score += 1.2;
    if (m.category === 'semantic' || m.category === 'semantic_memory') score += 1.0;
    if (m.category === 'episodic' || m.category === 'episodic_memory') score += 0.9;
    if (m.category === 'long_term') score += 1.1;

    // Keyword match
    const valLower = (m.memory_value || m.value || '').toLowerCase();
    const keyLower = (m.memory_key || m.key || '').toLowerCase();

    queryWords.forEach((word) => {
      if (valLower.includes(word)) score += 2.0;
      if (keyLower.includes(word)) score += 3.0;
    });

    // Confidence multiplier
    score *= m.confidence || 0.9;

    return { memory: m, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, maxResults).map((s) => s.memory);
}

/**
 * Format memories into clean markdown context block for LLM system prompt
 */
export function formatMemoriesForContext(memories = []) {
  if (!memories || memories.length === 0) return '';

  const categorized = {};
  memories.forEach((m) => {
    if (!categorized[m.category]) categorized[m.category] = [];
    categorized[m.category].push(m);
  });

  let block = '### PERSISTENT LONG-TERM USER & PROJECT MEMORIES (RECALLED CONTEXT)\n';
  Object.keys(categorized).forEach((cat) => {
    const formattedCat = cat.replace(/_/g, ' ').toUpperCase();
    block += `**[${formattedCat}]**\n`;
    categorized[cat].forEach((m) => {
      const k = m.memory_key || m.key || 'fact';
      const v = m.memory_value || m.value || '';
      const conf = m.confidence ? Math.round(m.confidence * 100) : 90;
      block += `- ${k}: ${v} (confidence: ${conf}%)\n`;
    });
  });

  block += '\n*Note for AI: Use these established facts naturally without asking the user to repeat themselves.*';
  return block;
}
