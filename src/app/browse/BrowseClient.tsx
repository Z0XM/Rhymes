'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { SortField, SortOrder } from '@/lib/types';
import InlineEditCell from '@/components/inline-edit/InlineEditCell';
import InlineEditSelect from '@/components/inline-edit/InlineEditSelect';
import { STATUS_OPTIONS, getStatusLabel, getStatusColor } from '@/lib/constants';
import { useRhymes } from '@/hooks/useRhymes';
import { useMetadata } from '@/hooks/useMetadata';
import { useUpdateRhyme } from '@/hooks/useUpdateRhyme';
import TableSkeleton from '@/components/skeletons/TableSkeleton';

interface BrowseClientProps {
  isAdmin: boolean;
}

export default function BrowseClient({ isAdmin }: BrowseClientProps) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('thought_on');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filters, setFilters] = useState<Record<string, string>>({
    status: '',
    language: '',
    phase: ''
  });
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isTagsDropdownOpen, setIsTagsDropdownOpen] = useState(false);
  const tagsDropdownRef = useRef<HTMLDivElement>(null);

  const updateMutation = useUpdateRhyme();

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1); // Reset to first page on search
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [filters, selectedTags, sortField, sortOrder]);

  // Fetch rhymes with React Query
  const { data, isLoading, error } = useRhymes({
    page,
    limit: 20,
    sortBy: sortField,
    order: sortOrder,
    search: debouncedSearch || undefined,
    status: filters.status || undefined,
    language: filters.language || undefined,
    phase: filters.phase || undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
  });

  // Fetch metadata for dropdowns
  const { data: metadata } = useMetadata();

  const rhymes = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 1;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleFilter = (column: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [column]: value
    }));
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const toggleTagsDropdown = () => {
    setIsTagsDropdownOpen(!isTagsDropdownOpen);
  };

  const updateRhymeField = async (rhymeId: number, field: string, value: any) => {
    try {
      await updateMutation.mutateAsync({
        id: rhymeId,
        data: { [field]: value },
      });
    } catch (error) {
      console.error('Update failed:', error);
      throw error;
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tagsDropdownRef.current && !tagsDropdownRef.current.contains(event.target as Node)) {
        setIsTagsDropdownOpen(false);
      }
    };

    if (isTagsDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isTagsDropdownOpen]);

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return '↕️';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-white to-violet-50/30 overflow-visible">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-12 overflow-visible">
        <div className="mb-8">
          
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search rhymes, tags, or authors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-3 bg-white/50 backdrop-blur-sm border border-purple-100/50 rounded-xl focus:ring-2 focus:ring-purple-200 focus:border-transparent shadow-sm placeholder-gray-400 transition-all duration-300 text-sm"
                />
                <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center px-4 py-2 bg-white/50 backdrop-blur-sm rounded-xl shadow-sm border border-purple-100/50">
                <span className="text-sm text-gray-500">
                  <span className="font-medium text-purple-600">{rhymes.length}</span> of <span className="font-medium text-purple-600">{total}</span>
                </span>
              </div>
              {(filters.status || filters.language || filters.phase || selectedTags.length > 0 || searchQuery) && (
                <button
                  onClick={() => {
                    setFilters({ status: '', language: '', phase: '' });
                    setSelectedTags([]);
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors duration-300 cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="text-center text-red-600 bg-red-50 px-4 py-3 rounded-lg mb-8">
            Failed to load rhymes. Please try again.
          </div>
        )}

        <div className="bg-white/50 backdrop-blur-sm shadow-sm rounded-xl overflow-visible border border-purple-100/50">
          <div className="overflow-x-auto overflow-y-visible">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-purple-50/50 to-violet-50/50">
                <tr>
                  <th
                    onClick={() => handleSort('title')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-600 cursor-pointer hover:bg-purple-50 hover:text-purple-600 transition-colors duration-300"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2" />
                      </svg>
                      <span>Title</span>
                      <span className="text-purple-500">{getSortIcon('title')}</span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    <div className="space-y-2">
                      <div 
                        onClick={() => handleSort('status')}
                        className="flex items-center space-x-2 cursor-pointer hover:bg-purple-100 hover:text-purple-600 transition-colors duration-200 p-1 rounded"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Status</span>
                        <span className="text-purple-500">{getSortIcon('status')}</span>
                      </div>
                      <select
                        value={filters.status}
                        onChange={(e) => handleFilter('status', e.target.value)}
                        className="w-full text-xs bg-white border border-purple-200 rounded px-2 py-1 focus:ring-1 focus:ring-purple-500 focus:border-transparent"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="">All Status</option>
                        {STATUS_OPTIONS.map(status => (
                          <option key={status.value} value={status.value}>{status.label}</option>
                        ))}
                      </select>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    <div className="space-y-2">
                      <div 
                        onClick={() => handleSort('language')}
                        className="flex items-center space-x-2 cursor-pointer hover:bg-purple-100 hover:text-purple-600 transition-colors duration-200 p-1 rounded"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                        </svg>
                        <span>Language</span>
                        <span className="text-purple-500">{getSortIcon('language')}</span>
                      </div>
                      <select
                        value={filters.language}
                        onChange={(e) => handleFilter('language', e.target.value)}
                        className="w-full text-xs bg-white border border-purple-200 rounded px-2 py-1 focus:ring-1 focus:ring-purple-500 focus:border-transparent"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="">All Languages</option>
                        {metadata?.languages.map(language => (
                          <option key={language} value={language}>{language}</option>
                        ))}
                      </select>
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('rating')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-600 cursor-pointer hover:bg-purple-50 hover:text-purple-600 transition-colors duration-300"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                      </svg>
                      <span>Rating</span>
                      <span className="text-purple-500">{getSortIcon('rating')}</span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    <div className="space-y-2">
                      <div 
                        onClick={() => handleSort('phase')}
                        className="flex items-center space-x-2 cursor-pointer hover:bg-purple-100 hover:text-purple-600 transition-colors duration-200 p-1 rounded"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        <span>Phase</span>
                        <span className="text-purple-500">{getSortIcon('phase')}</span>
                      </div>
                      <select
                        value={filters.phase}
                        onChange={(e) => handleFilter('phase', e.target.value)}
                        className="w-full text-xs bg-white border border-purple-200 rounded px-2 py-1 focus:ring-1 focus:ring-purple-500 focus:border-transparent"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <option value="">All Phases</option>
                        {metadata?.phases.map(phase => (
                          <option key={phase} value={phase}>{phase}</option>
                        ))}
                      </select>
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort('thought_on')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-600 cursor-pointer hover:bg-purple-50 hover:text-purple-600 transition-colors duration-300"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Date</span>
                      <span className="text-purple-500">{getSortIcon('thought_on')}</span>
                    </div>
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                          </svg>
                          <span>Tags</span>
                        </div>
                        {selectedTags.length > 0 && (
                          <span className="text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded-full">
                            {selectedTags.length}
                          </span>
                        )}
                      </div>
                      <div className="relative" ref={tagsDropdownRef}>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleTagsDropdown();
                          }}
                          className="w-full text-xs bg-white border border-purple-200 rounded px-2 py-1 focus:ring-1 focus:ring-purple-500 focus:border-transparent text-left flex items-center justify-between"
                        >
                          <span>
                            {selectedTags.length === 0 
                              ? 'All Tags' 
                              : selectedTags.length === 1 
                                ? selectedTags[0]
                                : `${selectedTags.length} tags selected`
                            }
                          </span>
                          <svg 
                            className={`w-3 h-3 transition-transform ${isTagsDropdownOpen ? 'rotate-180' : ''}`} 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        
                        {isTagsDropdownOpen && (
                          <div className="absolute top-full left-0 z-50 mt-1 bg-white border border-purple-200 rounded shadow-lg max-h-40 overflow-y-auto w-64">
                            {metadata?.tags.map(tag => (
                              <label
                                key={tag}
                                className="flex items-center space-x-2 px-3 py-2 hover:bg-purple-50 cursor-pointer text-xs"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <input
                                  type="checkbox"
                                  checked={selectedTags.includes(tag)}
                                  onChange={() => handleTagToggle(tag)}
                                  className="rounded border-purple-300 text-purple-600 focus:ring-purple-500"
                                />
                                <span className="truncate">{tag}</span>
                              </label>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white/30 divide-y divide-purple-100/30">
                {isLoading ? (
                  <tr>
                    <td colSpan={7}>
                      <TableSkeleton rows={20} />
                    </td>
                  </tr>
                ) : rhymes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                      No rhymes found. Try adjusting your filters.
                    </td>
                  </tr>
                ) : (
                  rhymes.map((rhyme) => (
                    <tr
                      key={rhyme.id}
                      className="hover:bg-purple-50/50 transition-all duration-300 group relative"
                      onClick={(e) => {
                        // Only navigate if not clicking on an editable cell
                        if (!(e.target as HTMLElement).closest('.inline-edit-cell')) {
                          window.location.href = `/rhyme/${rhyme.id}`;
                        }
                      }}
                    >
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <div className="inline-edit-cell" onClick={(e) => e.stopPropagation()}>
                            <InlineEditCell
                              value={rhyme.title || 'Untitled'}
                              onSave={(value) => updateRhymeField(rhyme.id, 'title', value)}
                              className="text-sm font-medium text-gray-900"
                            />
                          </div>
                        ) : (
                          <div className="text-sm font-medium text-gray-900 group-hover:text-purple-600 transition-colors cursor-pointer">
                            {rhyme.title || 'Untitled'}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <div className="inline-edit-cell" onClick={(e) => e.stopPropagation()}>
                            <InlineEditSelect
                              value={rhyme.status}
                              onSave={(value) => updateRhymeField(rhyme.id, 'status', value)}
                              options={[...STATUS_OPTIONS]}
                              renderValue={(val) => (
                                <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(val)}`}>
                                  {getStatusLabel(val)}
                                </span>
                              )}
                            />
                          </div>
                        ) : (
                          <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(rhyme.status)}`}>
                            {getStatusLabel(rhyme.status)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <div className="inline-edit-cell" onClick={(e) => e.stopPropagation()}>
                            <InlineEditCell
                              value={rhyme.language}
                              onSave={(value) => updateRhymeField(rhyme.id, 'language', value)}
                              className="text-sm text-gray-700"
                            />
                          </div>
                        ) : (
                          <span className="text-sm text-gray-700">{rhyme.language}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <div className="inline-edit-cell flex items-center space-x-3" onClick={(e) => e.stopPropagation()}>
                            <InlineEditCell
                              value={rhyme.rating}
                              onSave={(value) => updateRhymeField(rhyme.id, 'rating', value)}
                              type="number"
                              renderValue={(val) => (
                                <>
                                  <span className="font-semibold text-purple-600">{val}</span>
                                  <div className="w-20 bg-purple-100 rounded-full h-2">
                                    <div
                                      className="bg-gradient-to-r from-purple-500 to-violet-500 h-2 rounded-full transition-all duration-300"
                                      style={{ width: `${(Number(val) / 10) * 100}%` }}
                                    ></div>
                                  </div>
                                </>
                              )}
                            />
                          </div>
                        ) : (
                          <div className="flex items-center space-x-3">
                            <span className="font-semibold text-purple-600">{rhyme.rating}</span>
                            <div className="w-20 bg-purple-100 rounded-full h-2">
                              <div
                                className="bg-gradient-to-r from-purple-500 to-violet-500 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${(rhyme.rating / 10) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <div className="inline-edit-cell" onClick={(e) => e.stopPropagation()}>
                            <InlineEditCell
                              value={rhyme.phase}
                              onSave={(value) => updateRhymeField(rhyme.id, 'phase', value)}
                              className="text-sm text-gray-700"
                            />
                          </div>
                        ) : (
                          <span className="text-sm text-gray-700">{rhyme.phase}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isAdmin ? (
                          <div className="inline-edit-cell" onClick={(e) => e.stopPropagation()}>
                            <InlineEditCell
                              value={rhyme.thought_on || ''}
                              onSave={(value) => updateRhymeField(rhyme.id, 'thought_on', value || null)}
                              type="date"
                              className="text-sm text-gray-500"
                            />
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">{rhyme.thought_on}</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {rhyme.tags.slice(0, 2).map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className="inline-flex px-2 py-1 text-xs bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 rounded-full font-medium"
                            >
                              {tag}
                            </span>
                          ))}
                          {rhyme.tags.length > 2 && (
                            <div className="relative group">
                              <span className="text-xs text-purple-500 font-medium cursor-pointer hover:text-purple-600 transition-colors">
                                +{rhyme.tags.length - 2}
                              </span>
                              <div className="absolute bottom-full left-0 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10 whitespace-nowrap">
                                {rhyme.tags.slice(2).join(', ')}
                                <div className="absolute top-full left-2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Page {page} of {totalPages}
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-4 py-2 bg-white/50 backdrop-blur-sm rounded-lg border border-purple-100/50 text-gray-700 hover:bg-purple-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              
              {/* Page numbers */}
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (page <= 3) {
                    pageNum = i + 1;
                  } else if (page >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = page - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`px-3 py-2 rounded-lg transition-colors ${
                        page === pageNum
                          ? 'bg-purple-500 text-white'
                          : 'bg-white/50 text-gray-700 hover:bg-purple-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-4 py-2 bg-white/50 backdrop-blur-sm rounded-lg border border-purple-100/50 text-gray-700 hover:bg-purple-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
