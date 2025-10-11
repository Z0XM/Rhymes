import { RhymeStatus } from '@prisma/client';
import { prisma } from './db';
import { Rhyme, Language, Phase, Tag } from './types';

// Helper function to convert Prisma Rhyme to our Rhyme interface
function convertToRhyme(rhyme: any): Rhyme {
  return {
    id: rhyme.id,
    title: rhyme.title,
    content: rhyme.content,
    status: rhyme.status,
    thought_on: rhyme.thoughtOn ? rhyme.thoughtOn.toISOString().split('T')[0] : null,
    language: rhyme.language?.name || '',
    languageId: rhyme.languageId,
    rating: rhyme.rating,
    phase: rhyme.phase?.name || '',
    phaseId: rhyme.phaseId,
    tags: rhyme.tags?.map((rt: any) => rt.tag.name) || [],
  };
}

// Standard include for rhyme queries
const rhymeInclude = {
  language: true,
  phase: true,
  tags: {
    include: {
      tag: true,
    },
  },
};

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  order?: 'asc' | 'desc';
  search?: string;
  status?: string;
  language?: string;
  phase?: string;
  tags?: string[];
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  totalPages: number;
  hasMore: boolean;
}

export async function getRhymes(): Promise<Rhyme[]> {
  const rhymes = await prisma.rhyme.findMany({
    include: rhymeInclude,
    orderBy: { id: 'asc' },
  });
  return rhymes.map(convertToRhyme);
}

export async function getPaginatedRhymes(params: PaginationParams): Promise<PaginatedResult<Rhyme>> {
  const {
    page = 1,
    limit = 20,
    sortBy = 'thoughtOn',
    order = 'desc',
    search,
    status,
    language,
    phase,
    tags,
  } = params;

  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (status) {
    where.status = status;
  }

  if (language) {
    where.language = {
      name: language,
    };
  }

  if (phase) {
    where.phase = {
      name: phase,
    };
  }

  if (tags && tags.length > 0) {
    where.tags = {
      some: {
        tag: {
          name: { in: tags },
        },
      },
    };
  }

  // Build orderBy
  let orderBy: any = { id: 'asc' };
  
  if (sortBy === 'thought_on' || sortBy === 'thoughtOn') {
    orderBy = { thoughtOn: order };
  } else if (sortBy === 'rating') {
    orderBy = { rating: order };
  } else if (sortBy === 'title') {
    orderBy = { title: order };
  } else if (sortBy === 'status') {
    orderBy = { status: order };
  } else if (sortBy === 'language') {
    orderBy = { language: { name: order } };
  } else if (sortBy === 'phase') {
    orderBy = { phase: { name: order } };
  }

  // Execute queries in parallel
  const [rhymes, total] = await Promise.all([
    prisma.rhyme.findMany({
      where,
      include: rhymeInclude,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.rhyme.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    data: rhymes.map(convertToRhyme),
    total,
    page,
    totalPages,
    hasMore: page < totalPages,
  };
}

export async function getFilteredRhymes(filter: 'recent' | 'rated', limit?: number): Promise<Rhyme[]> {
  let rhymes;
  
  if (filter === 'recent') {
    rhymes = await prisma.rhyme.findMany({
      where: {
        thoughtOn: { not: null },
        status: {
          notIn: [RhymeStatus.Idea, RhymeStatus.Scrapped, RhymeStatus.InProgress],
        },
      },
      include: rhymeInclude,
      orderBy: { thoughtOn: 'desc' },
      take: limit,
    });
  } else if (filter === 'rated') {
    // Get all rhymes with rating = 10
    rhymes = await prisma.rhyme.findMany({
      where: {
        rating: 10,
      },
      include: rhymeInclude,
      orderBy: { thoughtOn: 'desc' }, // Order by date for consistency
    });
  } else {
    rhymes = await prisma.rhyme.findMany({
      include: rhymeInclude,
      take: limit,
    });
  }
  
  return rhymes.map(convertToRhyme);
}

export async function getRhymeById(id: string | number): Promise<Rhyme | null> {
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
  const rhyme = await prisma.rhyme.findUnique({
    where: { id: numericId },
    include: rhymeInclude,
  });
  return rhyme ? convertToRhyme(rhyme) : null;
}

export async function searchRhymes(query: string): Promise<Rhyme[]> {
  const lowercaseQuery = query.toLowerCase();
  const rhymes = await prisma.rhyme.findMany({
    include: rhymeInclude,
  });
  
  const filtered = rhymes.filter(rhyme => 
    rhyme.title.toLowerCase().includes(lowercaseQuery) ||
    rhyme.content.toLowerCase().includes(lowercaseQuery) ||
    rhyme.tags.some((rt: any) => rt.tag.name.toLowerCase().includes(lowercaseQuery)) ||
    rhyme.language?.name.toLowerCase().includes(lowercaseQuery) ||
    rhyme.phase?.name.toLowerCase().includes(lowercaseQuery)
  );
  
  return filtered.map(convertToRhyme);
}

export function sortRhymes(rhymes: Rhyme[], field: string, order: 'asc' | 'desc'): Rhyme[] {
  return [...rhymes].sort((a, b) => {
    let aValue: any = a[field as keyof Rhyme];
    let bValue: any = b[field as keyof Rhyme];
    
    if (field === 'thought_on') {
      aValue = aValue ? new Date(aValue).getTime() : 0;
      bValue = bValue ? new Date(bValue).getTime() : 0;
    }
    
    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }
    
    if (order === 'asc') {
      return aValue > bValue ? 1 : aValue < bValue ? -1 : 0;
    } else {
      return aValue < bValue ? 1 : aValue > bValue ? -1 : 0;
    }
  });
}

// Helper function to get or create a language
async function getOrCreateLanguage(name: string): Promise<number> {
  const language = await prisma.language.upsert({
    where: { name },
    update: {},
    create: { name },
  });
  return language.id;
}

// Helper function to get or create a phase
async function getOrCreatePhase(name: string): Promise<number> {
  const phase = await prisma.phase.upsert({
    where: { name },
    update: {},
    create: { name },
  });
  return phase.id;
}

// Helper function to get or create tags (optimized for batch operations)
async function getOrCreateTags(tagNames: string[]): Promise<number[]> {
  if (tagNames.length === 0) return [];
  
  // Batch upsert all tags in parallel
  const tagPromises = tagNames.map(name =>
    prisma.tag.upsert({
      where: { name },
      update: {},
      create: { name },
    })
  );
  
  const tags = await Promise.all(tagPromises);
  return tags.map(tag => tag.id);
}

export async function updateRhyme(
  id: number,
  data: {
    title?: string;
    content?: string;
    status?: string;
    thoughtOn?: Date | null;
    language?: string;
    rating?: number;
    phase?: string;
    tags?: string[];
  }
): Promise<Rhyme> {
  // Prepare update data
  const updateData: any = {};
  
  if (data.title !== undefined) updateData.title = data.title;
  if (data.content !== undefined) updateData.content = data.content;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.thoughtOn !== undefined) updateData.thoughtOn = data.thoughtOn;
  if (data.rating !== undefined) updateData.rating = data.rating;
  
  // Parallel execution of language and phase lookups
  const parallelTasks: Promise<any>[] = [];
  
  if (data.language !== undefined) {
    parallelTasks.push(
      getOrCreateLanguage(data.language).then(id => {
        updateData.languageId = id;
      })
    );
  }
  
  if (data.phase !== undefined) {
    parallelTasks.push(
      getOrCreatePhase(data.phase).then(id => {
        updateData.phaseId = id;
      })
    );
  }
  
  // Wait for parallel operations
  if (parallelTasks.length > 0) {
    await Promise.all(parallelTasks);
  }
  
  // Handle tags if provided - batch operations with transaction
  if (data.tags !== undefined) {
    // Get or create tags first
    const tagIds = await getOrCreateTags(data.tags);
    
    // Use transaction for atomic updates
    const updated = await prisma.$transaction(async (tx) => {
      // Update rhyme
      await tx.rhyme.update({
        where: { id },
        data: updateData,
      });
      
      // Update tag relations atomically
      await tx.rhymeTag.deleteMany({
        where: { rhymeId: id },
      });
      
      if (tagIds.length > 0) {
        await tx.rhymeTag.createMany({
          data: tagIds.map(tagId => ({
            rhymeId: id,
            tagId,
          })),
        });
      }
      
      // Fetch updated rhyme with all relations
      return await tx.rhyme.findUnique({
        where: { id },
        include: rhymeInclude,
      });
    });
    
    return convertToRhyme(updated);
  }
  
  // Update rhyme without tags
  const updated = await prisma.rhyme.update({
    where: { id },
    data: updateData,
    include: rhymeInclude,
  });
  
  return convertToRhyme(updated);
}

export async function createRhyme(data: {
  title?: string;
  content: string;
  status?: RhymeStatus;
  thoughtOn?: Date | null;
  language?: string;
  rating?: number;
  phase?: string;
  tags?: string[];
}): Promise<Rhyme> {
  // Parallel execution: get/create language, phase, and tags
  const [languageId, phaseId, tagIds] = await Promise.all([
    getOrCreateLanguage(data.language || 'English'),
    getOrCreatePhase(data.phase || 'New'),
    data.tags && data.tags.length > 0 ? getOrCreateTags(data.tags) : Promise.resolve([]),
  ]);
  
  // Create rhyme
  const rhyme = await prisma.rhyme.create({
    data: {
      title: data.title || '',
      content: data.content,
      status: data.status || RhymeStatus.Idea,
      thoughtOn: data.thoughtOn,
      languageId,
      rating: data.rating || 0,
      phaseId,
    },
    include: rhymeInclude,
  });
  
  // Handle tags if any
  if (tagIds.length > 0) {
    await prisma.rhymeTag.createMany({
      data: tagIds.map(tagId => ({
        rhymeId: rhyme.id,
        tagId,
      })),
    });
    
    // Fetch rhyme with tags
    const rhymeWithTags = await prisma.rhyme.findUnique({
      where: { id: rhyme.id },
      include: rhymeInclude,
    });
    
    return convertToRhyme(rhymeWithTags!);
  }
  
  return convertToRhyme(rhyme);
}

// Get all languages
export async function getLanguages(): Promise<Language[]> {
  return await prisma.language.findMany({
    orderBy: { name: 'asc' },
  });
}

// Get all phases
export async function getPhases(): Promise<Phase[]> {
  return await prisma.phase.findMany({
    orderBy: { name: 'asc' },
  });
}

// Get all tags
export async function getTags(): Promise<Tag[]> {
  return await prisma.tag.findMany({
    orderBy: { name: 'asc' },
  });
}

// Re-export client-safe functions
export { sortRhymes as sortRhymesClient } from './client-utils';
