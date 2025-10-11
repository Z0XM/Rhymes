import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Rhyme } from '@/lib/types';

interface UpdateRhymeParams {
  id: number;
  data: Partial<Rhyme>;
}

export function useUpdateRhyme() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateRhymeParams) => {
      const response = await fetch(`/api/rhyme/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update rhyme');
      }

      return response.json();
    },
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['rhyme', id] });
      await queryClient.cancelQueries({ queryKey: ['rhymes'] });

      // Snapshot previous values
      const previousRhyme = queryClient.getQueryData<{ rhyme: Rhyme }>(['rhyme', id]);

      // Optimistically update cache
      queryClient.setQueryData(['rhyme', id], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          rhyme: { ...old.rhyme, ...data },
        };
      });

      // Update in paginated lists
      queryClient.setQueriesData({ queryKey: ['rhymes'] }, (old: any) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: old.data.map((rhyme: Rhyme) =>
            rhyme.id === id ? { ...rhyme, ...data } : rhyme
          ),
        };
      });

      return { previousRhyme };
    },
    onError: (err, { id }, context) => {
      // Rollback on error
      if (context?.previousRhyme) {
        queryClient.setQueryData(['rhyme', id], context.previousRhyme);
      }
    },
    onSettled: (data, error, { id }) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['rhyme', id] });
      queryClient.invalidateQueries({ queryKey: ['rhymes'] });
      queryClient.invalidateQueries({ queryKey: ['rhymes', 'featured'] });
    },
  });
}

