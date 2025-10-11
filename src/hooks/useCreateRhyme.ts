import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Rhyme } from '@/lib/types';

export function useCreateRhyme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: Partial<Rhyme>) => {
      const response = await fetch('/api/rhyme', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create rhyme');
      }

      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch rhymes lists
      queryClient.invalidateQueries({ queryKey: ['rhymes'] });
      queryClient.invalidateQueries({ queryKey: ['rhymes', 'featured'] });
      queryClient.invalidateQueries({ queryKey: ['metadata'] });
    },
  });
}

