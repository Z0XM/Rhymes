'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import TiptapLink from '@tiptap/extension-link';
import { STATUS_OPTIONS } from '@/lib/constants';
import { useCreateRhyme } from '@/hooks/useCreateRhyme';

export default function NewRhymePage() {
  const router = useRouter();
  const createMutation = useCreateRhyme();
  
  const [formData, setFormData] = useState({
    title: '',
    status: 'Idea',
    language: 'English',
    rating: '0',
    phase: 'New',
    thought_on: '',
    tags: '',
  });
  const [error, setError] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      TiptapLink.configure({
        openOnClick: false,
      }),
    ],
    content: '',
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-[300px] px-4 py-3',
      },
    },
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!editor) {
      setError('Editor not initialized');
      return;
    }

    const content = editor.getHTML();
    if (!content || content === '<p></p>') {
      setError('Content is required');
      return;
    }

    setError('');

    try {
      const tagsArray = formData.tags
        .split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);

      const result = await createMutation.mutateAsync({
        title: formData.title,
        content: content,
        status: formData.status,
        language: formData.language,
        rating: parseFloat(formData.rating),
        phase: formData.phase,
        thought_on: formData.thought_on || null,
        tags: tagsArray,
      });

      // Redirect to the newly created rhyme
      router.push(`/rhyme/${result.rhyme.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-white to-violet-50/30">
      <div className="max-w-4xl mx-auto px-6 lg:px-8 py-12">
        <div className="mb-8 flex justify-between items-center">
          <h1 className="text-4xl font-serif font-medium text-gray-800">
            Create New Rhyme
          </h1>
          <Link
            href="/browse"
            className="text-purple-600 hover:text-purple-700 font-medium"
          >
            Cancel
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/50 backdrop-blur-sm shadow-lg rounded-2xl border border-purple-100/50 p-8 space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Title
            </label>
            <input
              type="text"
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter title"
            />
          </div>

          {/* Content */}
          <div>
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
              Content <span className="text-red-500">*</span>
            </label>
            <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
              {/* Toolbar */}
              <div className="border-b border-gray-200 p-2 flex flex-wrap gap-1 bg-gray-50">
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleBold().run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('bold') ? 'bg-purple-200' : ''}`}
                  title="Bold"
                >
                  <strong>B</strong>
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleItalic().run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('italic') ? 'bg-purple-200' : ''}`}
                  title="Italic"
                >
                  <em>I</em>
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleUnderline().run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('underline') ? 'bg-purple-200' : ''}`}
                  title="Underline"
                >
                  <u>U</u>
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleStrike().run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('strike') ? 'bg-purple-200' : ''}`}
                  title="Strikethrough"
                >
                  <s>S</s>
                </button>
                <div className="w-px h-8 bg-gray-300 mx-1"></div>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('heading', { level: 1 }) ? 'bg-purple-200' : ''}`}
                  title="Heading 1"
                >
                  H1
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('heading', { level: 2 }) ? 'bg-purple-200' : ''}`}
                  title="Heading 2"
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('heading', { level: 3 }) ? 'bg-purple-200' : ''}`}
                  title="Heading 3"
                >
                  H3
                </button>
                <div className="w-px h-8 bg-gray-300 mx-1"></div>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleBulletList().run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('bulletList') ? 'bg-purple-200' : ''}`}
                  title="Bullet List"
                >
                  •
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive('orderedList') ? 'bg-purple-200' : ''}`}
                  title="Numbered List"
                >
                  1.
                </button>
                <div className="w-px h-8 bg-gray-300 mx-1"></div>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().setTextAlign('left').run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive({ textAlign: 'left' }) ? 'bg-purple-200' : ''}`}
                  title="Align Left"
                >
                  ⫣
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().setTextAlign('center').run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive({ textAlign: 'center' }) ? 'bg-purple-200' : ''}`}
                  title="Align Center"
                >
                  ≡
                </button>
                <button
                  type="button"
                  onClick={() => editor?.chain().focus().setTextAlign('right').run()}
                  className={`p-2 rounded hover:bg-gray-200 ${editor?.isActive({ textAlign: 'right' }) ? 'bg-purple-200' : ''}`}
                  title="Align Right"
                >
                  ⫤
                </button>
              </div>
              
              {/* Editor */}
              <EditorContent editor={editor} />
            </div>
            <p className="mt-2 text-xs text-gray-500">
              Use the toolbar to format your text. Content is saved as HTML.
            </p>
          </div>
          
          <style jsx global>{`
            .ProseMirror {
              min-height: 300px;
            }
            .ProseMirror:focus {
              outline: none;
            }
            .ProseMirror p {
              margin: 0.5em 0;
            }
            .ProseMirror h1,
            .ProseMirror h2,
            .ProseMirror h3 {
              margin: 0.75em 0 0.5em;
            }
            .ProseMirror ul,
            .ProseMirror ol {
              padding-left: 1.5em;
              margin: 0.5em 0;
            }
          `}</style>

          {/* Status, Language, Phase */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="language" className="block text-sm font-medium text-gray-700 mb-2">
                Language
              </label>
              <input
                type="text"
                id="language"
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="phase" className="block text-sm font-medium text-gray-700 mb-2">
                Phase
              </label>
              <input
                type="text"
                id="phase"
                value={formData.phase}
                onChange={(e) => setFormData({ ...formData, phase: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Rating and Date */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="rating" className="block text-sm font-medium text-gray-700 mb-2">
                Rating (0-10)
              </label>
              <input
                type="number"
                id="rating"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                min="0"
                max="10"
                step="0.1"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <div>
              <label htmlFor="thought_on" className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                id="thought_on"
                value={formData.thought_on}
                onChange={(e) => setFormData({ ...formData, thought_on: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <input
              type="text"
              id="tags"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Comma-separated tags (e.g., Sad, Self, Poetry)"
            />
            <p className="mt-1 text-xs text-gray-500">
              Separate tags with commas
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Link
              href="/browse"
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="px-6 py-3 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-lg hover:from-purple-600 hover:to-violet-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Rhyme'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

