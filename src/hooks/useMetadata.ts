import { useQuery } from '@tanstack/react-query';

interface Metadata {
  statuses: { value: string; label: string }[];
  languages: string[];
  phases: string[];
  tags: string[];
}

export function useMetadata() {
  return useQuery<Metadata>({
    queryKey: ['metadata'],
    queryFn: async () => {
      const response = await fetch('/api/metadata');
      if (!response.ok) {
        throw new Error('Failed to fetch metadata');
      }
      return response.json();
    },
    staleTime: 10 * 60 * 1000, // 10 minutes (rarely changes)
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

