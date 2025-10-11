-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "rhymes";

-- Move enum type
ALTER TYPE "rhyme_status" SET SCHEMA "rhymes";

-- Move tables to rhymes schema
ALTER TABLE IF EXISTS "rhymes" SET SCHEMA "rhymes";
ALTER TABLE IF EXISTS "languages" SET SCHEMA "rhymes";
ALTER TABLE IF EXISTS "phases" SET SCHEMA "rhymes";
ALTER TABLE IF EXISTS "tags" SET SCHEMA "rhymes";
ALTER TABLE IF EXISTS "rhyme_tags" SET SCHEMA "rhymes";

-- Update enum references in rhymes table to use the new schema
-- This is handled automatically by PostgreSQL when moving the enum type

