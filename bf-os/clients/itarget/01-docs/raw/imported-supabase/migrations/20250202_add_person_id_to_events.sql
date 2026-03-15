-- Migration: Add person_id to events_itarget_api
-- Description: Events are now user-specific since API returns personalized data

-- Step 1: Add person_id column
ALTER TABLE events_itarget_api
ADD COLUMN person_id BIGINT;

-- Step 2: Drop old primary key if exists (id alone)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'events_itarget_api_pkey'
    ) THEN
        ALTER TABLE events_itarget_api DROP CONSTRAINT events_itarget_api_pkey;
    END IF;
END $$;

-- Step 3: Create composite primary key (person_id, id)
-- This allows each user to have their own version of each event
ALTER TABLE events_itarget_api
ADD PRIMARY KEY (person_id, id);

-- Step 4: Create index for faster queries by person_id
CREATE INDEX IF NOT EXISTS idx_events_person_id ON events_itarget_api(person_id);

-- Step 5: Add foreign key to users_itarget_api if desired (optional)
ALTER TABLE events_itarget_api
ADD CONSTRAINT fk_events_person_id
FOREIGN KEY (person_id) REFERENCES users_itarget_api(person_id) ON DELETE CASCADE;

-- Step 6: Update comments
COMMENT ON TABLE events_itarget_api IS 'Personalized event catalog per user - each user gets their own event data based on their subscription status';
COMMENT ON COLUMN events_itarget_api.person_id IS 'The user this personalized event data belongs to';
COMMENT ON COLUMN events_itarget_api.id IS 'Activity schedule ID from iTarget API (unique per user)';
