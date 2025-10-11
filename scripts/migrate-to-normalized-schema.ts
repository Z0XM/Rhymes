import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

interface RhymeJSON {
  title: string;
  content: string;
  status: string;
  thought_on: string | null;
  language: string;
  rating: number;
  phase: string;
  tags: string[];
}

async function main() {
  console.log('Starting migration to normalized schema...');

  try {
    // Read existing rhymes from JSON (backup)
    const rhymesJsonPath = path.join(__dirname, '..', 'public', 'rhymes.json');
    const rhymesData: RhymeJSON[] = JSON.parse(fs.readFileSync(rhymesJsonPath, 'utf-8'));
    console.log(`Found ${rhymesData.length} rhymes in JSON file`);

    // Extract unique languages and phases
    const uniqueLanguages = Array.from(new Set(rhymesData.map(r => r.language)));
    const uniquePhases = Array.from(new Set(rhymesData.map(r => r.phase)));
    const uniqueTags = Array.from(new Set(rhymesData.flatMap(r => r.tags)));

    console.log(`Found ${uniqueLanguages.length} unique languages`);
    console.log(`Found ${uniquePhases.length} unique phases`);
    console.log(`Found ${uniqueTags.length} unique tags`);

    // Create or get languages
    console.log('Creating languages...');
    const languageMap = new Map<string, number>();
    for (const langName of uniqueLanguages) {
      const language = await prisma.language.upsert({
        where: { name: langName },
        update: {},
        create: { name: langName },
      });
      languageMap.set(langName, language.id);
    }

    // Create or get phases
    console.log('Creating phases...');
    const phaseMap = new Map<string, number>();
    for (const phaseName of uniquePhases) {
      const phase = await prisma.phase.upsert({
        where: { name: phaseName },
        update: {},
        create: { name: phaseName },
      });
      phaseMap.set(phaseName, phase.id);
    }

    // Create or get tags
    console.log('Creating tags...');
    const tagMap = new Map<string, number>();
    for (const tagName of uniqueTags) {
      const tag = await prisma.tag.upsert({
        where: { name: tagName },
        update: {},
        create: { name: tagName },
      });
      tagMap.set(tagName, tag.id);
    }

    // Clear existing rhymes
    console.log('Clearing existing rhymes...');
    await prisma.rhyme.deleteMany({});

    // Create rhymes with relations
    console.log('Creating rhymes with relations...');
    let successCount = 0;
    for (const rhyme of rhymesData) {
      try {
        const languageId = languageMap.get(rhyme.language);
        const phaseId = phaseMap.get(rhyme.phase);

        if (!languageId || !phaseId) {
          console.error(`Missing language or phase for rhyme: ${rhyme.title}`);
          continue;
        }

        // Create rhyme
        const createdRhyme = await prisma.rhyme.create({
          data: {
            title: rhyme.title,
            content: rhyme.content,
            status: rhyme.status,
            thoughtOn: rhyme.thought_on ? new Date(rhyme.thought_on) : null,
            languageId,
            rating: rhyme.rating,
            phaseId,
          },
        });

        // Create tag relations
        for (const tagName of rhyme.tags) {
          const tagId = tagMap.get(tagName);
          if (tagId) {
            await prisma.rhymeTag.create({
              data: {
                rhymeId: createdRhyme.id,
                tagId,
              },
            });
          }
        }

        successCount++;
      } catch (error) {
        console.error(`Failed to create rhyme "${rhyme.title}":`, error);
      }
    }

    console.log(`✅ Successfully migrated ${successCount} out of ${rhymesData.length} rhymes`);

    // Verify the data
    const count = await prisma.rhyme.count();
    const languageCount = await prisma.language.count();
    const phaseCount = await prisma.phase.count();
    const tagCount = await prisma.tag.count();
    
    console.log(`\nFinal counts:`);
    console.log(`- Rhymes: ${count}`);
    console.log(`- Languages: ${languageCount}`);
    console.log(`- Phases: ${phaseCount}`);
    console.log(`- Tags: ${tagCount}`);

  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();

