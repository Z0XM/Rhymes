'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Rhyme } from '@/lib/types';
import InlineEditText from '@/components/inline-edit/InlineEditText';
import InlineEditRichText from '@/components/inline-edit/InlineEditRichText';
import InlineEditNumber from '@/components/inline-edit/InlineEditNumber';
import InlineEditDate from '@/components/inline-edit/InlineEditDate';
import InlineEditTags from '@/components/inline-edit/InlineEditTags';
import InlineEditSelect from '@/components/inline-edit/InlineEditSelect';
import { STATUS_OPTIONS, getStatusLabel, getStatusColor } from '@/lib/constants';
import { useUpdateRhyme } from '@/hooks/useUpdateRhyme';

interface RhymeContentProps {
  rhyme: Rhyme;
  isAdmin: boolean;
}

export default function RhymeContent({ rhyme, isAdmin }: RhymeContentProps) {
  const [localRhyme, setLocalRhyme] = useState(rhyme);
  const updateMutation = useUpdateRhyme();

  // Update local state when rhyme prop changes
  useEffect(() => {
    setLocalRhyme(rhyme);
  }, [rhyme]);

  const updateField = async (field: string, value: any) => {
    // Optimistically update local state
    setLocalRhyme(prev => ({ ...prev, [field]: value }));

    try {
      await updateMutation.mutateAsync({
        id: rhyme.id,
        data: { [field]: value },
      });
    } catch (error) {
      // Revert on error
      setLocalRhyme(rhyme);
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-white to-violet-50/30">
      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-12">
        <div className="mb-8 flex justify-between items-center">
          <Link
            href="/browse"
            className="inline-flex items-center text-purple-500 hover:text-purple-600 font-medium transition-colors duration-300 cursor-pointer"
          >
            <svg className="mr-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Browse
          </Link>

          {isAdmin && (
            <div className="text-sm text-purple-600 bg-purple-50 px-3 py-1 rounded-full">
              Double-click any field to edit
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {isAdmin ? (
              <InlineEditText
                value={localRhyme.title}
                onSave={async (value) => updateField('title', value)}
                placeholder="Untitled"
                className="text-4xl font-serif font-medium text-gray-800"
                inputClassName="text-4xl font-serif font-medium"
              />
            ) : (
              <h1 className="text-4xl font-serif font-medium text-gray-800">
                {localRhyme.title || 'Untitled'}
              </h1>
            )}
            
            {isAdmin ? (
              <InlineEditRichText
                value={localRhyme.content}
                onSave={async (value) => updateField('content', value)}
                placeholder="Enter content..."
                className="text-gray-600 leading-relaxed"
              />
            ) : (
              <div 
                className="text-gray-600 leading-relaxed prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{ __html: localRhyme.content }}
              />
            )}
          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="text-sm text-gray-500 space-y-3">
                <div>
                  <span className="font-medium text-purple-500">Status:</span>
                  {isAdmin ? (
                    <div className="mt-1">
                      <InlineEditSelect
                        value={localRhyme.status}
                        onSave={async (value) => updateField('status', value)}
                        options={STATUS_OPTIONS}
                        renderValue={(val) => (
                          <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(val)}`}>
                            {getStatusLabel(val)}
                          </span>
                        )}
                      />
                    </div>
                  ) : (
                    <span className={`ml-2 inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(localRhyme.status)}`}>
                      {getStatusLabel(localRhyme.status)}
                    </span>
                  )}
                </div>
                
                <div>
                  <span className="font-medium text-purple-500">Language:</span>
                  {isAdmin ? (
                    <div className="mt-1">
                      <InlineEditText
                        value={localRhyme.language}
                        onSave={async (value) => updateField('language', value)}
                        placeholder="Language"
                      />
                    </div>
                  ) : (
                    <span className="ml-2">{localRhyme.language}</span>
                  )}
                </div>
                
                <div>
                  <span className="font-medium text-purple-500">Rating:</span>
                  {isAdmin ? (
                    <div className="mt-1">
                      <InlineEditNumber
                        value={localRhyme.rating}
                        onSave={async (value) => updateField('rating', value)}
                        min={0}
                        max={10}
                        step={0.1}
                      />
                    </div>
                  ) : (
                    <span className="ml-2">{localRhyme.rating}/10</span>
                  )}
                </div>
                
                <div>
                  <span className="font-medium text-purple-500">Phase:</span>
                  {isAdmin ? (
                    <div className="mt-1">
                      <InlineEditText
                        value={localRhyme.phase}
                        onSave={async (value) => updateField('phase', value)}
                        placeholder="Phase"
                      />
                    </div>
                  ) : (
                    <span className="ml-2">{localRhyme.phase}</span>
                  )}
                </div>
                
                {(localRhyme.thought_on || isAdmin) && (
                  <div>
                    <span className="font-medium text-purple-500">Date:</span>
                    {isAdmin ? (
                      <div className="mt-1">
                        <InlineEditDate
                          value={localRhyme.thought_on}
                          onSave={async (value) => updateField('thought_on', value)}
                        />
                      </div>
                    ) : (
                      <span className="ml-2">{localRhyme.thought_on}</span>
                    )}
                  </div>
                )}
              </div>
              
              {(localRhyme.tags.length > 0 || isAdmin) && (
                <div>
                  {isAdmin ? (
                    <InlineEditTags
                      value={localRhyme.tags}
                      onSave={async (value) => updateField('tags', value)}
                      label="Tags"
                    />
                  ) : (
                    <>
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Tags</h3>
                      <div className="flex flex-wrap gap-2">
                        {localRhyme.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-purple-50 text-purple-600 rounded-lg text-xs font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
