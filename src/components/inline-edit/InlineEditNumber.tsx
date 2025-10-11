'use client';

import { useInlineEdit } from './useInlineEdit';

interface InlineEditNumberProps {
  value: number;
  onSave: (value: number) => Promise<void>;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  label?: string;
}

export default function InlineEditNumber({
  value: initialValue,
  onSave,
  min = 0,
  max = 10,
  step = 0.1,
  className = '',
  label,
}: InlineEditNumberProps) {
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
      <div className={`group relative inline-block ${className}`}>
        {label && <div className="text-xs text-gray-500 mb-1">{label}</div>}
        <div
          onDoubleClick={startEditing}
          className="cursor-pointer hover:bg-purple-50 px-2 py-1 rounded transition-colors inline-flex items-center group-hover:ring-1 group-hover:ring-purple-200"
        >
          <span className="font-semibold text-purple-600">{value}</span>
          {max && <span className="text-gray-500 text-sm ml-1">/{max}</span>}
          <svg
            className="w-4 h-4 ml-2 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"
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
      </div>
    );
  }

  return (
    <div className={`${className}`}>
      {label && <div className="text-xs text-gray-500 mb-1">{label}</div>}
      <div className="space-y-2">
        <input
          type="number"
          value={value}
          onChange={(e) => setValue(parseFloat(e.target.value))}
          onKeyDown={handleKeyDown}
          min={min}
          max={max}
          step={step}
          className="w-32 px-3 py-2 border-2 border-purple-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          autoFocus
        />
        
        {error && (
          <div className="text-red-600 text-sm">{error}</div>
        )}
        
        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-1.5 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-lg hover:from-purple-600 hover:to-violet-600 transition-all disabled:opacity-50 text-sm font-medium"
          >
            {isSaving ? 'Saving...' : 'Save'}
          </button>
          <button
            onClick={handleCancel}
            disabled={isSaving}
            className="px-4 py-1.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

