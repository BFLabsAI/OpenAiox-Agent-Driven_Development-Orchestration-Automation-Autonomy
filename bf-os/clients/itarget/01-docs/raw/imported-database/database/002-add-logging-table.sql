-- ============================================================================
-- iTarget Middleware - API Logging Table
-- ============================================================================
-- Tracks all API calls to Edge Functions for monitoring and debugging
-- ============================================================================

CREATE TABLE IF NOT EXISTS api_logs_itarget (
    id BIGSERIAL PRIMARY KEY,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL,
    request_body JSONB,
    response_body JSONB,
    status_code INTEGER,
    duration_ms INTEGER,
    error_message TEXT,
    user_id TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_logs_endpoint ON api_logs_itarget(endpoint);
CREATE INDEX IF NOT EXISTS idx_logs_status ON api_logs_itarget(status_code);
CREATE INDEX IF NOT EXISTS idx_logs_created ON api_logs_itarget(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_logs_user_id ON api_logs_itarget(user_id);
CREATE INDEX IF NOT EXISTS idx_logs_status_code ON api_logs_itarget(status_code);

-- Enable Row Level Security
ALTER TABLE api_logs_itarget ENABLE ROW LEVEL SECURITY;

-- Service role has full access
CREATE POLICY "service_full_logs" ON api_logs_itarget FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Authenticated users can only see their own logs
CREATE POLICY "user_own_logs" ON api_logs_itarget FOR SELECT TO authenticated USING (user_id = auth.uid()::text);

-- Comment
COMMENT ON TABLE api_logs_itarget IS 'Logs all Edge Function API calls for monitoring and debugging';
