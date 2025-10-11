// Status enum values
export const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: 'Idea', label: 'Idea' },
  { value: 'InProgress', label: 'In Progress' },
  { value: 'Done', label: 'Done' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'YouTube', label: 'YouTube' },
  { value: 'Scrapped', label: 'Scrapped' },
];

export type RhymeStatus = 'Idea' | 'InProgress' | 'Done' | 'Instagram' | 'YouTube' | 'Scrapped';

// Helper to get display label for status
export function getStatusLabel(status: string): string {
  const option = STATUS_OPTIONS.find(opt => opt.value === status);
  return option?.label || status;
}

// Helper to get status badge color
export function getStatusColor(status: string): string {
  switch (status) {
    case 'Instagram':
      return 'bg-green-100 text-green-700';
    case 'YouTube':
      return 'bg-red-100 text-red-700';
    case 'Done':
      return 'bg-blue-100 text-blue-700';
    case 'InProgress':
      return 'bg-yellow-100 text-yellow-700';
    case 'Scrapped':
      return 'bg-gray-100 text-gray-700';
    case 'Idea':
      return 'bg-purple-100 text-purple-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

