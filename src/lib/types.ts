export interface Rhyme {
  id: number;
  title: string;
  content: string;
  status: string;
  thought_on: string | null;
  language: string; // Keep as string for backward compatibility
  languageId?: number; // Optional for updates
  rating: number;
  phase: string; // Keep as string for backward compatibility
  phaseId?: number; // Optional for updates
  tags: string[]; // Array of tag names for backward compatibility
}

export interface Language {
  id: number;
  name: string;
}

export interface Phase {
  id: number;
  name: string;
}

export interface Tag {
  id: number;
  name: string;
}

export type SortField = 'thought_on' | 'rating' | 'title' | 'status' | 'language' | 'phase';
export type SortOrder = 'asc' | 'desc';
export type FilterType = 'recent' | 'rated';
