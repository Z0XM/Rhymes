// Client-safe utility functions that don't require database access
import { Rhyme } from './types';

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

