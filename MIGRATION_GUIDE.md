# Database Schema Migration Guide

## Overview

The database has been refactored to normalize the data structure:
- **Tags**: Now a separate `tags` table with many-to-many relationship
- **Languages**: Now a separate `languages` table with one-to-many relationship
- **Phases**: Now a separate `phases` table with one-to-many relationship

This provides better data integrity, easier querying, and prevents duplication.

## What Changed

### Database Schema
- ✅ `rhymes.tags` (String[]) → `Tag` model + `RhymeTag` junction table
- ✅ `rhymes.language` (String) → `Language` model with foreign key
- ✅ `rhymes.phase` (String) → `Phase` model with foreign key

### Code Changes
- ✅ Updated `prisma/schema.prisma` with new models
- ✅ Updated `src/lib/types.ts` with new interfaces (backward compatible)
- ✅ Updated `src/lib/data.ts` to handle relations automatically
- ✅ Updated `scripts/seed.ts` for new schema
- ✅ Created `scripts/migrate-to-normalized-schema.ts` for existing data

## Migration Steps

### 1. Regenerate Prisma Client

```bash
npx prisma generate
```

This will update the Prisma client types to match the new schema.

### 2. Create Migration (Optional but Recommended)

If you want to track schema changes:

```bash
npx prisma migrate dev --name normalize-schema
```

This creates a migration file in `prisma/migrations/`.

### 3. Apply Schema to Database

```bash
npx prisma db push
```

This updates your database schema without creating a migration.

### 4. Migrate Existing Data

Run the migration script to transfer data from the old structure to the new one:

```bash
pnpm tsx scripts/migrate-to-normalized-schema.ts
```

Or use the seed script if starting fresh:

```bash
pnpm db:seed
```

### 5. Restart Development Server

```bash
# Stop current server (Ctrl+C)
pnpm dev
```

## What Stays The Same

**The API remains backward compatible!** Your existing components and code will work without changes because:

1. The `Rhyme` interface still has `language: string`, `phase: string`, and `tags: string[]`
2. The data layer automatically converts between database relations and flat strings
3. All queries include the related data automatically

## Example: How It Works

### Before (Old Schema)
```typescript
{
  id: 1,
  title: "My Rhyme",
  language: "English",    // String
  phase: "Draft",         // String
  tags: ["Sad", "Love"]   // Array of strings
}
```

### After (New Schema - Database)
```typescript
// Rhyme table
{
  id: 1,
  title: "My Rhyme",
  languageId: 1,  // Foreign key
  phaseId: 2,     // Foreign key
}

// Languages table
{ id: 1, name: "English" }

// Phases table
{ id: 2, name: "Draft" }

// Tags table
{ id: 1, name: "Sad" }
{ id: 2, name: "Love" }

// RhymeTags junction table
{ rhymeId: 1, tagId: 1 }
{ rhymeId: 1, tagId: 2 }
```

### After (API Response - Still the same!)
```typescript
{
  id: 1,
  title: "My Rhyme",
  language: "English",    // Automatically resolved
  phase: "Draft",         // Automatically resolved
  tags: ["Sad", "Love"]   // Automatically resolved
}
```

## Benefits

1. **Data Integrity**: Can't have typos like "Englsh" vs "English"
2. **Easy Querying**: Find all rhymes in a language with a simple join
3. **Tag Management**: Can rename a tag globally in one place
4. **Performance**: Indexed foreign keys for faster queries
5. **Flexibility**: Can add metadata to languages/phases/tags later

## Troubleshooting

### Error: "Property 'language' does not exist on Prisma client"

**Solution**: Run `npx prisma generate` to regenerate the Prisma client.

### Error: "Foreign key constraint failed"

**Solution**: Make sure to run the migration script to populate the `languages`, `phases`, and `tags` tables before creating rhymes.

### Existing data disappeared

**Solution**: The migration script (`migrate-to-normalized-schema.ts`) preserves all data. If you used `db:push` before migrating data, run the migration script to restore from the JSON backup.

## Rollback (If Needed)

If you need to rollback:

1. Restore the old `schema.prisma` from git history
2. Run `npx prisma generate`
3. Run `npx prisma db push`
4. Restore the old version of `src/lib/data.ts`

However, the new schema is backward compatible, so rollback shouldn't be necessary.

## Next Steps

After migration:

1. ✅ All inline editing still works
2. ✅ Browse table still works
3. ✅ Creating new rhymes still works
4. ✅ Updating rhymes still works

Optional enhancements you can now add:
- Language dropdown with existing languages
- Phase dropdown with existing phases
- Tag autocomplete from existing tags
- Tag management page
- Language/Phase management pages

