-- ==============================================================================
-- DISTRIBUTIVE COVERING — POSTGRESQL SCHEMA FOR TRUCK ACTION & ANOMALY DETECTION
-- Version: 2.4.0 (Autonomous Supply Chain Intelligence)
-- ==============================================================================

-- 1. Raw GPS Events
CREATE TABLE IF NOT EXISTS gps_events (
    id SERIAL PRIMARY KEY,
    event_id VARCHAR(64) UNIQUE NOT NULL,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    speed_kmh DOUBLE PRECISION NOT NULL,
    heading_deg DOUBLE PRECISION DEFAULT 0.0,
    horizontal_accuracy_m DOUBLE PRECISION DEFAULT 5.0,
    source VARCHAR(32) DEFAULT 'CARRIER_TELEMATICS', -- 'CARRIER_API', 'WEBHOOK', 'CSV_IMPORT', 'SIMULATION'
    sequence_number BIGINT NOT NULL,
    is_valid BOOLEAN DEFAULT TRUE,
    validation_status VARCHAR(64) DEFAULT 'VALIDATED',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    event_timestamp TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_gps_events_vehicle ON gps_events(vehicle_id, event_timestamp);
CREATE INDEX IF NOT EXISTS idx_gps_events_shipment ON gps_events(shipment_id, event_timestamp);

-- 2. Filtered / Smoothed GPS Points (Kalman Preprocessed)
CREATE TABLE IF NOT EXISTS gps_processed_points (
    id SERIAL PRIMARY KEY,
    raw_event_id VARCHAR(64) REFERENCES gps_events(event_id) ON DELETE CASCADE,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    original_latitude DOUBLE PRECISION NOT NULL,
    original_longitude DOUBLE PRECISION NOT NULL,
    filtered_latitude DOUBLE PRECISION NOT NULL,
    filtered_longitude DOUBLE PRECISION NOT NULL,
    accuracy_m DOUBLE PRECISION NOT NULL,
    processing_method VARCHAR(32) NOT NULL, -- 'KALMAN_SMOOTHED', 'ACCURACY_FILTERED', 'RAW_PASS'
    speed_kmh DOUBLE PRECISION NOT NULL,
    heading_deg DOUBLE PRECISION NOT NULL,
    distance_from_prev_m DOUBLE PRECISION DEFAULT 0.0,
    time_delta_sec DOUBLE PRECISION DEFAULT 0.0,
    is_jump BOOLEAN DEFAULT FALSE,
    is_stale BOOLEAN DEFAULT FALSE,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_gps_processed_vehicle ON gps_processed_points(vehicle_id, processed_at);

-- 3. Google Roads Map Matching Segments
CREATE TABLE IF NOT EXISTS matched_road_segments (
    id SERIAL PRIMARY KEY,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    original_latitude DOUBLE PRECISION NOT NULL,
    original_longitude DOUBLE PRECISION NOT NULL,
    snapped_latitude DOUBLE PRECISION NOT NULL,
    snapped_longitude DOUBLE PRECISION NOT NULL,
    place_id VARCHAR(128),
    road_name VARCHAR(128),
    match_quality VARCHAR(32) DEFAULT 'CONFIRMED', -- 'CONFIRMED', 'AMBIGUOUS', 'NO_MATCH_INTERPOLATED'
    provider VARCHAR(32) DEFAULT 'GOOGLE_ROADS_API',
    matched_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_matched_road_place ON matched_road_segments(place_id);

-- 4. Trajectory Features (Windowed Time-Series)
CREATE TABLE IF NOT EXISTS trajectory_features (
    id SERIAL PRIMARY KEY,
    feature_id VARCHAR(64) UNIQUE NOT NULL,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    window_start TIMESTAMP WITH TIME ZONE NOT NULL,
    window_end TIMESTAMP WITH TIME ZONE NOT NULL,
    speed_kmh DOUBLE PRECISION NOT NULL,
    speed_change_kmh DOUBLE PRECISION NOT NULL,
    acceleration_ms2 DOUBLE PRECISION NOT NULL,
    deceleration_ms2 DOUBLE PRECISION NOT NULL,
    distance_travelled_km DOUBLE PRECISION NOT NULL,
    heading_change_deg DOUBLE PRECISION NOT NULL,
    turn_angle_deg DOUBLE PRECISION NOT NULL,
    stop_duration_sec DOUBLE PRECISION NOT NULL,
    movement_duration_sec DOUBLE PRECISION NOT NULL,
    avg_speed_kmh DOUBLE PRECISION NOT NULL,
    max_speed_kmh DOUBLE PRECISION NOT NULL,
    speed_variance DOUBLE PRECISION NOT NULL,
    sampling_interval_sec DOUBLE PRECISION NOT NULL,
    distance_from_planned_route_m DOUBLE PRECISION NOT NULL,
    route_deviation_duration_sec DOUBLE PRECISION NOT NULL,
    distance_to_next_checkpoint_km DOUBLE PRECISION,
    distance_to_destination_km DOUBLE PRECISION,
    remaining_route_km DOUBLE PRECISION,
    road_context VARCHAR(64) DEFAULT 'EXPRESSWAY_CORRIDOR',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_trajectory_features_window ON trajectory_features(vehicle_id, window_end);

-- 5. Isolation Forest Anomaly Detections
CREATE TABLE IF NOT EXISTS anomaly_detections (
    id SERIAL PRIMARY KEY,
    detection_id VARCHAR(64) UNIQUE NOT NULL,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    anomaly_score DOUBLE PRECISION NOT NULL, -- 0.0 to 1.0 (Higher = more anomalous)
    anomaly_flag BOOLEAN NOT NULL,
    anomaly_type VARCHAR(64) NOT NULL, -- 'RAPID_DECELERATION_CANDIDATE', 'UNUSUAL_STOP_CANDIDATE', etc.
    detection_method VARCHAR(32) DEFAULT 'ISOLATION_FOREST_UNSUPERVISED',
    feature_snapshot JSONB NOT NULL,
    detected_at TIMESTAMP WITH TIME ZONE NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_anomaly_detections_score ON anomaly_detections(anomaly_score DESC);

-- 6. XGBoost Truck Action Predictions
CREATE TABLE IF NOT EXISTS truck_action_predictions (
    id SERIAL PRIMARY KEY,
    prediction_id VARCHAR(64) UNIQUE NOT NULL,
    detection_id VARCHAR(64) REFERENCES anomaly_detections(detection_id) ON DELETE CASCADE,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    model_version VARCHAR(32) NOT NULL DEFAULT 'v2.4.0-xgb',
    predicted_class VARCHAR(64) NOT NULL, -- 'RAPID_DECELERATION', 'SHARP_TURN', etc.
    class_probability DOUBLE PRECISION NOT NULL,
    all_class_probabilities JSONB NOT NULL,
    evidence_type VARCHAR(32) NOT NULL, -- 'OBSERVED_EVENT', 'ESTIMATED_EVENT', 'POTENTIAL_ANOMALY', 'UNCERTAIN_EVENT'
    predicted_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 7. SHAP Explainable AI Attributions
CREATE TABLE IF NOT EXISTS shap_explanations (
    id SERIAL PRIMARY KEY,
    explanation_id VARCHAR(64) UNIQUE NOT NULL,
    prediction_id VARCHAR(64) REFERENCES truck_action_predictions(prediction_id) ON DELETE CASCADE,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    base_value DOUBLE PRECISION NOT NULL,
    predicted_value DOUBLE PRECISION NOT NULL,
    top_contributing_features JSONB NOT NULL, -- Array of { feature, value, shap_value, direction, description }
    positive_contributions JSONB NOT NULL,
    negative_contributions JSONB NOT NULL,
    human_explanation TEXT NOT NULL,
    model_version VARCHAR(32) NOT NULL,
    generated_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 8. Shipment Risk & Cargo Disturbance Assessments
CREATE TABLE IF NOT EXISTS shipment_risk_assessments (
    id SERIAL PRIMARY KEY,
    assessment_id VARCHAR(64) UNIQUE NOT NULL,
    prediction_id VARCHAR(64) REFERENCES truck_action_predictions(prediction_id) ON DELETE CASCADE,
    vehicle_id VARCHAR(32) NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    severity VARCHAR(16) NOT NULL, -- 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'
    operational_risk_score DOUBLE PRECISION NOT NULL,
    cargo_disturbance_risk VARCHAR(64) NOT NULL, -- 'LOW ESTIMATED DISTURBANCE RISK', etc.
    disclaimer TEXT NOT NULL DEFAULT 'Cargo movement and physical damage were not directly observed. This is an estimate based on GPS trajectory and shipment context.',
    product_category VARCHAR(64),
    fragility_tier VARCHAR(16),
    assessed_at TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 9. Historical Shipment Incidents
CREATE TABLE IF NOT EXISTS historical_incidents (
    id SERIAL PRIMARY KEY,
    incident_id VARCHAR(64) UNIQUE NOT NULL,
    shipment_id VARCHAR(32) NOT NULL,
    vehicle_id VARCHAR(32) NOT NULL,
    carrier VARCHAR(64) NOT NULL,
    route_name VARCHAR(128) NOT NULL,
    outcome VARCHAR(64) NOT NULL, -- 'SUCCESS', 'CARRIER_DELAY', 'VEHICLE_FAILURE', 'ROUTE_DELAY', 'UNUSUAL_STOP', 'PRODUCT_DAMAGE_CONFIRMED', etc.
    delay_minutes INTEGER DEFAULT 0,
    cargo_damage_claimed BOOLEAN DEFAULT FALSE,
    associated_prediction_id VARCHAR(64),
    notes TEXT,
    incident_timestamp TIMESTAMP WITH TIME ZONE NOT NULL
);

-- 10. Human Incident Reviews (Feedback Loop)
CREATE TABLE IF NOT EXISTS incident_reviews (
    id SERIAL PRIMARY KEY,
    review_id VARCHAR(64) UNIQUE NOT NULL,
    detection_id VARCHAR(64) NOT NULL,
    prediction_id VARCHAR(64) NOT NULL,
    reviewed_by VARCHAR(64) NOT NULL,
    status VARCHAR(32) NOT NULL, -- 'CONFIRMED', 'REJECTED', 'UNCERTAIN'
    reviewer_notes TEXT,
    ground_truth_label VARCHAR(64),
    queued_for_retraining BOOLEAN DEFAULT TRUE,
    reviewed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Model Versions Registry
CREATE TABLE IF NOT EXISTS model_versions (
    id SERIAL PRIMARY KEY,
    version_tag VARCHAR(32) UNIQUE NOT NULL,
    model_type VARCHAR(32) NOT NULL, -- 'XGBOOST_CLASSIFIER', 'ISOLATION_FOREST'
    parameters JSONB NOT NULL,
    trained_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    training_sample_count INTEGER NOT NULL,
    validation_accuracy DOUBLE PRECISION NOT NULL,
    f1_macro DOUBLE PRECISION NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    approved_by VARCHAR(64)
);

-- 12. Model Performance Evaluations
CREATE TABLE IF NOT EXISTS model_evaluations (
    id SERIAL PRIMARY KEY,
    evaluation_id VARCHAR(64) UNIQUE NOT NULL,
    model_version VARCHAR(32) NOT NULL,
    test_dataset_size INTEGER NOT NULL,
    precision_score DOUBLE PRECISION NOT NULL,
    recall_score DOUBLE PRECISION NOT NULL,
    f1_score DOUBLE PRECISION NOT NULL,
    f1_macro DOUBLE PRECISION NOT NULL,
    roc_auc DOUBLE PRECISION,
    pr_auc DOUBLE PRECISION,
    brier_score DOUBLE PRECISION,
    detection_latency_ms DOUBLE PRECISION,
    false_alerts_per_veh_hour DOUBLE PRECISION,
    per_class_metrics JSONB NOT NULL,
    confusion_matrix JSONB NOT NULL,
    evaluated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 13. Prediction Outcomes Linkage
CREATE TABLE IF NOT EXISTS prediction_outcomes (
    id SERIAL PRIMARY KEY,
    prediction_id VARCHAR(64) REFERENCES truck_action_predictions(prediction_id) ON DELETE CASCADE,
    actual_incident_id VARCHAR(64) REFERENCES historical_incidents(incident_id),
    is_true_positive BOOLEAN,
    is_false_positive BOOLEAN,
    is_false_negative BOOLEAN,
    linked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- DISTRIBUTIVE IQ — ADVANCED CONVERSATIONAL INTELLIGENCE & MULTI-LLM ECOSYSTEM
-- Version: 3.0.0 (Persistent Memory, RAG, Multi-Agent & Multi-LLM Gateway)
-- ==============================================================================

-- 14. AI Conversations
CREATE TABLE IF NOT EXISTS ai_conversations (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    title VARCHAR(256) NOT NULL,
    summary TEXT,
    topic VARCHAR(128) DEFAULT 'General Logistics Intelligence',
    is_pinned BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    model_id VARCHAR(64) DEFAULT 'gemini-1.5-flash',
    provider_id VARCHAR(32) DEFAULT 'gemini',
    system_prompt TEXT,
    message_count INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_conversations_user ON ai_conversations(user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_ai_conversations_pinned ON ai_conversations(user_id, is_pinned);

-- 15. AI Conversation Messages (With Branching Support)
CREATE TABLE IF NOT EXISTS ai_messages (
    id VARCHAR(64) PRIMARY KEY,
    conversation_id VARCHAR(64) REFERENCES ai_conversations(id) ON DELETE CASCADE,
    parent_message_id VARCHAR(64), -- Enables conversation branching
    branch_index INTEGER DEFAULT 0,
    sender VARCHAR(32) NOT NULL, -- 'user', 'assistant', 'system', 'agent', 'tool'
    role VARCHAR(32) NOT NULL, -- 'user', 'assistant', 'system', 'tool'
    sender_name VARCHAR(128),
    content TEXT NOT NULL,
    thoughts TEXT, -- Chain-of-thought / reasoning steps
    tokens_in INTEGER DEFAULT 0,
    tokens_out INTEGER DEFAULT 0,
    latency_ms DOUBLE PRECISION DEFAULT 0.0,
    model_used VARCHAR(64),
    provider_used VARCHAR(32),
    citations JSONB DEFAULT '[]'::jsonb, -- Array of source references
    tool_calls JSONB DEFAULT '[]'::jsonb,
    is_edited BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_messages_conv ON ai_messages(conversation_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_ai_messages_parent ON ai_messages(parent_message_id);

-- 16. Persistent Multi-Tier Memory Store
CREATE TABLE IF NOT EXISTS ai_memories (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    category VARCHAR(32) NOT NULL, -- 'short_term', 'long_term', 'episodic', 'semantic', 'preference', 'project', 'conversational'
    memory_key VARCHAR(128) NOT NULL,
    memory_value TEXT NOT NULL,
    confidence DOUBLE PRECISION DEFAULT 0.95,
    source_conversation_id VARCHAR(64),
    source_message_id VARCHAR(64),
    provenance TEXT,
    access_count INTEGER DEFAULT 0,
    last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_memories_user ON ai_memories(user_id, category, is_active);
CREATE INDEX IF NOT EXISTS idx_ai_memories_key ON ai_memories(user_id, memory_key);

-- 17. Knowledge Base Documents (Uploaded & External Sources)
CREATE TABLE IF NOT EXISTS ai_documents (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    filename VARCHAR(256) NOT NULL,
    file_type VARCHAR(32) NOT NULL, -- 'pdf', 'docx', 'txt', 'markdown', 'csv', 'json'
    file_size_bytes BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    doc_title VARCHAR(256),
    doc_summary TEXT,
    chunk_count INTEGER DEFAULT 0,
    status VARCHAR(32) DEFAULT 'INDEXED', -- 'UPLOADING', 'PROCESSING', 'INDEXED', 'ERROR'
    doc_metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    indexed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_documents_user ON ai_documents(user_id, created_at DESC);

-- 18. Document Chunks & Embeddings Index (RAG)
CREATE TABLE IF NOT EXISTS ai_document_chunks (
    id VARCHAR(64) PRIMARY KEY,
    document_id VARCHAR(64) REFERENCES ai_documents(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    token_count INTEGER NOT NULL,
    page_number INTEGER DEFAULT 1,
    section_title VARCHAR(256),
    embedding_vector JSONB, -- Vector representation (or pgvector column)
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_chunks_doc ON ai_document_chunks(document_id, chunk_index);

-- 19. Multi-LLM Provider Registry & Gateway Config
CREATE TABLE IF NOT EXISTS ai_providers_config (
    id VARCHAR(64) PRIMARY KEY,
    provider_name VARCHAR(32) UNIQUE NOT NULL, -- 'gemini', 'openai', 'anthropic', 'deepseek', 'ollama'
    display_name VARCHAR(128) NOT NULL,
    is_enabled BOOLEAN DEFAULT TRUE,
    base_url TEXT,
    default_model VARCHAR(64) NOT NULL,
    supported_models JSONB NOT NULL,
    temperature_default DOUBLE PRECISION DEFAULT 0.7,
    max_tokens_default INTEGER DEFAULT 2048,
    is_healthy BOOLEAN DEFAULT TRUE,
    last_ping_latency_ms DOUBLE PRECISION DEFAULT 0.0,
    last_checked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 20. Autonomous Multi-Agent Executions
CREATE TABLE IF NOT EXISTS ai_agent_executions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(64) REFERENCES ai_conversations(id) ON DELETE CASCADE,
    agent_name VARCHAR(64) NOT NULL, -- 'ResearchAgent', 'CodingAgent', 'ReasoningAgent', 'DataAnalysisAgent', 'DocumentAgent', 'MemoryAgent', 'VerificationAgent', 'ExecutionAgent'
    task_description TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'COMPLETED', -- 'PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'AWAITING_APPROVAL'
    steps_log JSONB DEFAULT '[]'::jsonb,
    input_params JSONB DEFAULT '{}'::jsonb,
    output_result JSONB DEFAULT '{}'::jsonb,
    error_message TEXT,
    execution_time_ms DOUBLE PRECISION DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_agent_exec ON ai_agent_executions(user_id, agent_name, created_at DESC);

-- 21. Autonomous Tool Executions & Permission Approvals
CREATE TABLE IF NOT EXISTS ai_tool_executions (
    id VARCHAR(64) PRIMARY KEY,
    execution_id VARCHAR(64) REFERENCES ai_agent_executions(id) ON DELETE CASCADE,
    tool_name VARCHAR(64) NOT NULL,
    input_payload JSONB NOT NULL,
    output_payload JSONB,
    requires_approval BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT TRUE,
    approved_by VARCHAR(64),
    status VARCHAR(32) DEFAULT 'SUCCESS', -- 'PENDING_APPROVAL', 'EXECUTED', 'REJECTED', 'FAILED'
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 22. AI Token Usage & Cost Governance
CREATE TABLE IF NOT EXISTS ai_token_usage (
    id SERIAL PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    conversation_id VARCHAR(64),
    provider VARCHAR(32) NOT NULL,
    model VARCHAR(64) NOT NULL,
    prompt_tokens INTEGER NOT NULL,
    completion_tokens INTEGER NOT NULL,
    total_tokens INTEGER NOT NULL,
    cost_usd DOUBLE PRECISION DEFAULT 0.0,
    recorded_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_ai_token_usage_user ON ai_token_usage(user_id, recorded_at DESC);


