-- Add last_sync column to users_itarget_api table
-- This tracks when the user's data was last synced from iTarget API

ALTER TABLE users_itarget_api
ADD COLUMN IF NOT EXISTS last_sync TIMESTAMPTZ DEFAULT NULL;

-- Create index for faster queries on sync status
CREATE INDEX IF NOT EXISTS idx_users_last_sync ON users_itarget_api(last_sync DESC);

-- Add comment for documentation
COMMENT ON COLUMN users_itarget_api.last_sync IS 'Timestamp of last data sync from iTarget API. Used for cache invalidation.';
