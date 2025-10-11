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

type RhymeStatus = 'Idea' | 'InProgress' | 'Done' | 'Instagram' | 'YouTube' | 'Scrapped';

// Map old status values to enum
function mapStatusToEnum(status: string): RhymeStatus {
  const normalized = status.replace(/\s+/g, '');
  
  switch (normalized.toLowerCase()) {
    case 'inprogress':
      return 'InProgress';
    case 'done':
      return 'Done';
    case 'instagram':
      return 'Instagram';
    case 'youtube':
      return 'YouTube';
    case 'scrapped':
      return 'Scrapped';
    case 'idea':
      return 'Idea';
    default:
      // Default to Idea for unknown statuses
      console.log(`Unknown status "${status}", mapping to Idea`);
      return 'Idea';
  }
}

async function main() {
  console.log('Starting database seed...');

  // Read rhymes from JSON file
  const rhymesJsonPath = path.join(__dirname, '..', 'public', 'rhymes.json');
  const rhymesData: RhymeJSON[] = JSON.parse(fs.readFileSync(rhymesJsonPath, 'utf-8'));
  console.log(`Found ${rhymesData.length} rhymes in JSON file`);

  // Extract unique languages, phases, and tags
  const uniqueLanguages = Array.from(new Set(rhymesData.map(r => r.language)));
  const uniquePhases = Array.from(new Set(rhymesData.map(r => r.phase)));
  const uniqueTags = Array.from(new Set(rhymesData.flatMap(r => r.tags)));

  console.log(`Found ${uniqueLanguages.length} unique languages`);
  console.log(`Found ${uniquePhases.length} unique phases`);
  console.log(`Found ${uniqueTags.length} unique tags`);

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.rhymeTag.deleteMany({});
  await prisma.rhyme.deleteMany({});
  await prisma.tag.deleteMany({});
  await prisma.language.deleteMany({});
  await prisma.phase.deleteMany({});

  // Create languages
  console.log('Creating languages...');
  const languageMap = new Map<string, number>();
  for (const langName of uniqueLanguages) {
    const language = await prisma.language.create({
      data: { name: langName },
    });
    languageMap.set(langName, language.id);
  }

  // Create phases
  console.log('Creating phases...');
  const phaseMap = new Map<string, number>();
  for (const phaseName of uniquePhases) {
    const phase = await prisma.phase.create({
      data: { name: phaseName },
    });
    phaseMap.set(phaseName, phase.id);
  }

  // Create tags
  console.log('Creating tags...');
  const tagMap = new Map<string, number>();
  for (const tagName of uniqueTags) {
    const tag = await prisma.tag.create({
      data: { name: tagName },
    });
    tagMap.set(tagName, tag.id);
  }

  // Create rhymes with relations
  console.log('Creating rhymes...');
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
          status: mapStatusToEnum(rhyme.status),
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
      console.error(`Failed to insert rhyme "${rhyme.title}":`, error);
    }
  }

  console.log(`✅ Successfully seeded ${successCount} out of ${rhymesData.length} rhymes`);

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
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
