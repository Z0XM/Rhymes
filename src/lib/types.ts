export interface Rhyme {
  title: string;
  content: string;
  status: string;
  thought_on: string | null;
  language: string;
  rating: number;
  phase: string;
  tags: string[];
}

export type SortField = 'thought_on' | 'rating' | 'title' | 'status' | 'language' | 'phase';
export type SortOrder = 'asc' | 'desc';
export type FilterType = 'recent' | 'rated';
