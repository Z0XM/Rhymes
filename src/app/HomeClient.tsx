'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FilterType } from '@/lib/types';
import { useFeaturedRhymes } from '@/hooks/useFeaturedRhymes';
import RhymeSkeleton from '@/components/skeletons/RhymeSkeleton';

export default function HomeClient() {
  const [filter, setFilter] = useState<FilterType>('recent');
  const { data, isLoading, error } = useFeaturedRhymes(filter, 7);

  const featuredRhymes = data?.rhymes || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-white to-violet-50/30">
      <div className="max-w-6xl mx-auto px-6 lg:px-8 py-12">
        <div className="flex justify-center items-center gap-3 mb-12">
          <div className="inline-flex bg-white/40 backdrop-blur-sm rounded-xl p-1 shadow-sm border border-purple-100/50">
            <button
              onClick={() => setFilter('recent')}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all duration-300 cursor-pointer flex items-center space-x-2 ${
                filter === 'recent'
                  ? 'bg-purple-100 text-purple-700 shadow-sm'
                  : 'text-gray-500 hover:text-purple-600 hover:bg-purple-50/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Most Recent</span>
            </button>
            <button
              onClick={() => setFilter('rated')}
              className={`px-5 py-2.5 rounded-lg font-medium transition-all duration-300 cursor-pointer flex items-center space-x-2 ${
                filter === 'rated'
                  ? 'bg-purple-100 text-purple-700 shadow-sm'
                  : 'text-gray-500 hover:text-purple-600 hover:bg-purple-50/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <span>Perfect 10s</span>
            </button>
          </div>

          <Link
            href="/browse"
            className="px-4 py-2.5 bg-white/40 backdrop-blur-sm rounded-xl shadow-sm border border-purple-100/50 text-gray-500 hover:text-purple-600 hover:bg-purple-50/50 transition-all duration-300 font-medium cursor-pointer flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            <span>Browse All</span>
          </Link>
        </div>

        {error && (
          <div className="text-center text-red-600 bg-red-50 px-4 py-3 rounded-lg mb-8">
            Failed to load rhymes. Please try again.
          </div>
        )}

        <div className="columns-1 lg:columns-2 gap-12 lg:gap-20 max-w-5xl mx-auto">
          {isLoading ? (
            <>
              {Array.from({ length: 7 }).map((_, i) => (
                <RhymeSkeleton key={i} />
              ))}
            </>
          ) : (
            featuredRhymes.map((rhyme) => (
              <div key={rhyme.id} className="group break-inside-avoid mb-12">
                <h3 className="text-2xl font-serif font-medium text-gray-800 group-hover:text-purple-600 transition-colors duration-300 mb-6">
                  {rhyme.title || 'Untitled'}
                </h3>
                
                <div 
                  className="text-gray-600 leading-relaxed prose prose-lg max-w-none"
                  dangerouslySetInnerHTML={{ __html: rhyme.content }}
                />
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}
