'use client';

import { useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';

interface InlineEditRichTextProps {
  value: string;
  onSave: (value: string) => Promise<void>;
  placeholder?: string;
  className?: string;
  label?: string;
}

export default function InlineEditRichText({
  value: initialValue,
  onSave,
  placeholder = 'Enter content...',
  className = '',
  label,
}: InlineEditRichTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
      }),
    ],
    content: initialValue,
    editable: isEditing,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-[300px] px-4 py-3',
      },
    },
  });

  useEffect(() => {
    if (editor && !isEditing) {
      editor.commands.setContent(initialValue);
    }
  }, [initialValue, editor, isEditing]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(isEditing);
    }
  }, [isEditing, editor]);

  const handleSave = async () => {
    if (!editor) return;
    
    setError('');
    setIsSaving(true);

    try {
      const html = editor.getHTML();
      await onSave(html);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    if (editor) {
      editor.commands.setContent(initialValue);
    }
    setIsEditing(false);
    setError('');
  };

  if (!isEditing) {
    return (
      <div className={`group relative ${className}`}>
        {label && <div className="text-sm font-medium text-gray-700 mb-2">{label}</div>}
        <div
          onDoubleClick={() => setIsEditing(true)}
          className="cursor-pointer hover:bg-purple-50 px-4 py-3 rounded-lg transition-colors min-h-[100px] group-hover:ring-2 group-hover:ring-purple-200 relative"
        >
          <EditorContent editor={editor} />
        </div>
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2 bg-white/90 px-2 py-1 rounded-lg shadow-sm">
          <svg
            className="w-4 h-4 text-gray-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
            />
          </svg>
          <span className="text-xs text-gray-600">Double-click to edit</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {label && <div className="text-sm font-medium text-gray-700 mb-2">{label}</div>}
      <div className="space-y-3">
        <div className="bg-white rounded-lg border-2 border-purple-300 overflow-hidden">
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
        
        <div className="text-xs text-gray-500 bg-purple-50 px-3 py-2 rounded">
          Use the toolbar to format your text. Content is saved as HTML.
        </div>
        
        {error && (
          <div className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded">
            {error}
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-lg hover:from-purple-600 hover:to-violet-600 transition-all disabled:opacity-50 font-medium"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <span className="text-xs text-gray-400 self-center ml-2">
            Esc to cancel
          </span>
        </div>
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
    </div>
  );
}
