-- ============================================================
-- MIGRATION: Adicionar person_id à tabela events_itarget_api
-- ============================================================
-- Execute isso no SQL Editor do Supabase:
-- https://supabase.com/dashboard/project/iixeygzkgfwetchjvpfo/sql
-- ============================================================

-- Step 1: Adicionar coluna person_id
ALTER TABLE events_itarget_api
ADD COLUMN IF NOT EXISTS person_id BIGINT;

-- Step 2: Remover chave primária antiga (se existir)
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'events_itarget_api_pkey'
    ) THEN
        ALTER TABLE events_itarget_api DROP CONSTRAINT events_itarget_api_pkey;
    END IF;
END $$;

-- Step 3: Criar chave primária composta (person_id, id)
-- Isso permite que cada usuário tenha sua própria versão de cada evento
ALTER TABLE events_itarget_api
ADD PRIMARY KEY (person_id, id);

-- Step 4: Criar índice para queries mais rápidas
CREATE INDEX IF NOT EXISTS idx_events_person_id ON events_itarget_api(person_id);

-- Step 5: Adicionar foreign key (opcional, mas recomendado)
ALTER TABLE events_itarget_api
DROP CONSTRAINT IF EXISTS fk_events_person_id;

ALTER TABLE events_itarget_api
ADD CONSTRAINT fk_events_person_id
FOREIGN KEY (person_id) REFERENCES users_itarget_api(person_id) ON DELETE CASCADE;

-- ============================================================
-- Verificar se funcionou:
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'events_itarget_api'
ORDER BY ordinal_position;
-- ============================================================
