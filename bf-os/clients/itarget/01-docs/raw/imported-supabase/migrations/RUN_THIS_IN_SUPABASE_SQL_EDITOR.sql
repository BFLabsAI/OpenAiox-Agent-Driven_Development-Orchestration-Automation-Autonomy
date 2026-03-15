-- ============================================================================
-- MIGRATION: Adicionar person_id à tabela events_itarget_api
-- ============================================================================
-- Execute isso no SQL Editor do Supabase:
-- https://supabase.com/dashboard/project/iixeygzkgfwetchjvpfo/sql/new
-- ============================================================================

-- Step 1: Adicionar coluna person_id (se não existir)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'events_itarget_api'
        AND column_name = 'person_id'
    ) THEN
        ALTER TABLE events_itarget_api ADD COLUMN person_id BIGINT;
    END IF;
END $$;

-- Step 2: Remover dados órfãos (events sem person_id após a migration)
-- Delete eventos antigos que não têm person_id (serão recriados pelo sync)
-- DESCOMENTE A LINHA ABAIXO SE QUISER LIMPAR DADOS ANTIGOS:
-- DELETE FROM events_itarget_api WHERE person_id IS NULL;

-- Step 3: Remover chave primária antiga se existir
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'events_itarget_api_pkey'
    ) THEN
        ALTER TABLE events_itarget_api DROP CONSTRAINT events_itarget_api_pkey;
    END IF;
END $$;

-- Step 4: Criar chave primária composta (person_id, id)
-- Isso permite que cada usuário tenha sua própria versão de cada evento
-- porque a API retorna dados personalizados por usuário
ALTER TABLE events_itarget_api
ADD PRIMARY KEY (person_id, id);

-- Step 5: Criar índice para queries mais rápidas por person_id
CREATE INDEX IF NOT EXISTS idx_events_person_id ON events_itarget_api(person_id);

-- Step 6: Adicionar foreign key para users_itarget_api
ALTER TABLE events_itarget_api
DROP CONSTRAINT IF EXISTS fk_events_person_id;

ALTER TABLE events_itarget_api
ADD CONSTRAINT fk_events_person_id
FOREIGN KEY (person_id)
REFERENCES users_itarget_api(person_id)
ON DELETE CASCADE;

-- ============================================================================
-- VERIFICAÇÃO
-- ============================================================================
-- Execute para verificar se funcionou:
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'events_itarget_api'
ORDER BY ordinal_position;

-- Esperado ver:
-- person_id | bigint | NO
-- id | integer | NO  (ou bigint dependendo da criação)
-- title | text | NO
-- etc...
