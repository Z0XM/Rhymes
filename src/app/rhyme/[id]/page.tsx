import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getRhymeById } from '@/lib/data';

interface RhymePageProps {
  params: {
    id: string;
  };
}

export default function RhymePage({ params }: RhymePageProps) {
  const rhyme = getRhymeById(params.id);

  if (!rhyme) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-white to-violet-50/30">
      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-12">
        <div className="mb-8">
          <Link
            href="/browse"
            className="inline-flex items-center text-purple-500 hover:text-purple-600 font-medium transition-colors duration-300 cursor-pointer"
          >
            <svg className="mr-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Browse
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
          <h1 className="text-4xl font-serif font-medium text-gray-800">
            {rhyme.title || 'Untitled'}
          </h1>
            
            <div 
              className="text-gray-600 leading-relaxed prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{ __html: rhyme.content }}
            />
          </div>
          
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <div className="text-sm text-gray-500 space-y-3">
                <div>
                  <span className="font-medium text-purple-500">Status:</span>
                  <span className="ml-2">{rhyme.status}</span>
                </div>
                <div>
                  <span className="font-medium text-purple-500">Language:</span>
                  <span className="ml-2">{rhyme.language}</span>
                </div>
                <div>
                  <span className="font-medium text-purple-500">Rating:</span>
                  <span className="ml-2">{rhyme.rating}/10</span>
                </div>
                <div>
                  <span className="font-medium text-purple-500">Phase:</span>
                  <span className="ml-2">{rhyme.phase}</span>
                </div>
                {rhyme.thought_on && (
                  <div>
                    <span className="font-medium text-purple-500">Date:</span>
                    <span className="ml-2">{rhyme.thought_on}</span>
                  </div>
                )}
              </div>
              
              {rhyme.tags.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {rhyme.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-purple-50 text-purple-600 rounded-lg text-xs font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
