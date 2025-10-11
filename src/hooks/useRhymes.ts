import { useQuery } from '@tanstack/react-query';
import { PaginatedResult } from '@/lib/data';
import { Rhyme } from '@/lib/types';

interface UseRhymesParams {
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

export function useRhymes(params: UseRhymesParams = {}) {
  const queryKey = ['rhymes', params];
  
  return useQuery<PaginatedResult<Rhyme>>({
    queryKey,
    queryFn: async () => {
      const searchParams = new URLSearchParams();
      
      if (params.page) searchParams.set('page', params.page.toString());
      if (params.limit) searchParams.set('limit', params.limit.toString());
      if (params.sortBy) searchParams.set('sortBy', params.sortBy);
      if (params.order) searchParams.set('order', params.order);
      if (params.search) searchParams.set('search', params.search);
      if (params.status) searchParams.set('status', params.status);
      if (params.language) searchParams.set('language', params.language);
      if (params.phase) searchParams.set('phase', params.phase);
      if (params.tags && params.tags.length > 0) {
        searchParams.set('tags', params.tags.join(','));
      }

      const response = await fetch(`/api/rhymes?${searchParams.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch rhymes');
      }
      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

