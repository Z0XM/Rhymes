'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import Link from 'next/link';
import { rhymes, searchRhymes, sortRhymes } from '@/lib/data';
import { SortField, SortOrder } from '@/lib/types';

export default function BrowsePage() {
  const [searchQuery, setSearchQuery] = useState('');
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

  const filteredAndSortedRhymes = useMemo(() => {
    let filtered = searchQuery ? searchRhymes(searchQuery) : rhymes;
    
    // Apply column filters
    if (filters.status) {
      filtered = filtered.filter(rhyme => rhyme.status === filters.status);
    }
    if (filters.language) {
      filtered = filtered.filter(rhyme => rhyme.language === filters.language);
    }
    if (filters.phase) {
      filtered = filtered.filter(rhyme => rhyme.phase === filters.phase);
    }
    if (selectedTags.length > 0) {
      filtered = filtered.filter(rhyme => 
        selectedTags.some(selectedTag => 
          rhyme.tags.some(tag => tag.toLowerCase().includes(selectedTag.toLowerCase()))
        )
      );
    }
    
    return sortRhymes(filtered, sortField, sortOrder);
  }, [searchQuery, sortField, sortOrder, filters, selectedTags]);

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

  const getUniqueValues = (field: keyof typeof rhymes[0]) => {
    return Array.from(new Set(rhymes.map(rhyme => rhyme[field] as string))).sort();
  };

  const getAllTags = () => {
    const allTags = rhymes.flatMap(rhyme => rhyme.tags);
    return Array.from(new Set(allTags)).sort();
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return '↕️';
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-white to-violet-50/30">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-12">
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
                  <span className="font-medium text-purple-600">{filteredAndSortedRhymes.length}</span> of <span className="font-medium text-purple-600">{rhymes.length}</span>
                </span>
              </div>
              {(filters.status || filters.language || filters.phase || selectedTags.length > 0) && (
                <button
                  onClick={() => {
                    setFilters({ status: '', language: '', phase: '' });
                    setSelectedTags([]);
                  }}
                  className="px-4 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors duration-300 cursor-pointer"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white/50 backdrop-blur-sm shadow-sm rounded-xl overflow-hidden border border-purple-100/50">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gradient-to-r from-purple-50/50 to-violet-50/50">
                <tr>
                  <th
                    onClick={() => handleSort('title')}
                    className="px-6 py-4 text-left text-sm font-medium text-gray-600 cursor-pointer hover:bg-purple-50 hover:text-purple-600 transition-colors duration-300"
                  >
                    <div className="flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={  2} d="M7 4V2a1 1 0 011-1h8a1 1 0 011 1v2m-9 0h10m-10 0a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V6a2 2 0 00-2-2" />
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
                        {getUniqueValues('status').map(status => (
                          <option key={status} value={status}>{status}</option>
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
                        {getUniqueValues('language').map(language => (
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
                        {getUniqueValues('phase').map(phase => (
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
                                    {getAllTags().map(tag => (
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
                        {filteredAndSortedRhymes.map((rhyme, index) => {
                          const originalIndex = rhymes.findIndex(r => r === rhyme);
                          return (
                          <tr
                            key={index}
                            className="hover:bg-purple-50/50 cursor-pointer transition-all duration-300 group"
                            onClick={() => window.location.href = `/rhyme/${originalIndex}`}
                          >
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900 group-hover:text-purple-600 transition-colors">
                        {rhyme.title || 'Untitled'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                        rhyme.status === 'Instagram' ? 'bg-green-100 text-green-700' :
                        rhyme.status === 'Done' ? 'bg-blue-100 text-blue-700' :
                        rhyme.status === 'In progress' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {rhyme.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {rhyme.language}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <span className="font-semibold text-purple-600">{rhyme.rating}</span>
                        <div className="w-20 bg-purple-100 rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-violet-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${(rhyme.rating / 10) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {rhyme.phase}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {rhyme.thought_on}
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
                          );
                        })}
                      </tbody>
          </table>
        </div>
      </div>

      </div>
    </div>
  );
}
