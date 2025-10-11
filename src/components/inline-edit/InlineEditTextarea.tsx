'use client';

import { useInlineEdit } from './useInlineEdit';

interface InlineEditTextareaProps {
  value: string;
  onSave: (value: string) => Promise<void>;
  placeholder?: string;
  className?: string;
  label?: string;
}

export default function InlineEditTextarea({
  value: initialValue,
  onSave,
  placeholder = 'Enter content...',
  className = '',
  label,
}: InlineEditTextareaProps) {
  const {
    isEditing,
    value,
    setValue,
    isSaving,
    error,
    startEditing,
    handleSave,
    handleCancel,
    handleKeyDown,
  } = useInlineEdit({ initialValue, onSave });

  if (!isEditing) {
    return (
      <div className={`group relative ${className}`}>
        {label && <div className="text-sm font-medium text-gray-700 mb-2">{label}</div>}
        <div
          onDoubleClick={startEditing}
          className="cursor-pointer hover:bg-purple-50 px-4 py-3 rounded-lg transition-colors min-h-[100px] group-hover:ring-2 group-hover:ring-purple-200 relative"
          dangerouslySetInnerHTML={{ __html: value || `<span class="text-gray-400">${placeholder}</span>` }}
        />
        <svg
          className="w-5 h-5 absolute top-2 right-2 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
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
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {label && <div className="text-sm font-medium text-gray-700 mb-2">{label}</div>}
      <div className="space-y-3">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full px-4 py-3 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm min-h-[200px]"
          autoFocus
        />
        
        <div className="text-xs text-gray-500 bg-purple-50 px-3 py-2 rounded">
          Use &lt;br&gt; tags for line breaks
        </div>
        
        {error && (
          <div className="text-red-600 text-sm">{error}</div>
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
            Ctrl+Enter to save, Esc to cancel
          </span>
        </div>
      </div>
    </div>
  );
}

