import { Rhyme } from './types';
import rhymesData from '../../public/rhymes.json';

export const rhymes: Rhyme[] = rhymesData as Rhyme[];

export function getFilteredRhymes(filter: 'recent' | 'rated', limit?: number): Rhyme[] {
  let filtered = [...rhymes];
  
  if (filter === 'recent') {
    filtered = filtered
      .filter(rhyme => rhyme.thought_on)
      .sort((a, b) => {
        if (!a.thought_on || !b.thought_on) return 0;
        return new Date(b.thought_on).getTime() - new Date(a.thought_on).getTime();
      });
  } else if (filter === 'rated') {
    filtered = filtered
      .sort((a, b) => b.rating - a.rating);
  }
  
  return limit ? filtered.slice(0, limit) : filtered;
}

export function getRhymeById(id: string): Rhyme | undefined {
  const index = parseInt(id, 10);
  return rhymes[index];
}

export function getRhymeIndexById(id: string): number {
  return parseInt(id, 10);
}

export function searchRhymes(query: string): Rhyme[] {
  const lowercaseQuery = query.toLowerCase();
  return rhymes.filter(rhyme => 
    rhyme.title.toLowerCase().includes(lowercaseQuery) ||
    rhyme.content.toLowerCase().includes(lowercaseQuery) ||
    rhyme.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery)) ||
    rhyme.language.toLowerCase().includes(lowercaseQuery) ||
    rhyme.phase.toLowerCase().includes(lowercaseQuery)
  );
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
