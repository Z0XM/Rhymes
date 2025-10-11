import { useQuery } from '@tanstack/react-query';
import { Rhyme } from '@/lib/types';

export function useFeaturedRhymes(filter: 'recent' | 'rated' = 'recent', limit: number = 5) {
  return useQuery<{ rhymes: Rhyme[] }>({
    queryKey: ['rhymes', 'featured', filter, limit],
    queryFn: async () => {
      const response = await fetch(`/api/rhymes/featured?filter=${filter}&limit=${limit}`);
      if (!response.ok) {
        throw new Error('Failed to fetch featured rhymes');
      }
      return response.json();
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

