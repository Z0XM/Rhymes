'use client';

import { useState, useRef, useEffect } from 'react';
import { useInlineEdit } from './useInlineEdit';
import { useMetadata } from '@/hooks/useMetadata';

interface InlineEditTagsProps {
  value: string[];
  onSave: (value: string[]) => Promise<void>;
  className?: string;
  label?: string;
}

export default function InlineEditTags({
  value: initialValue,
  onSave,
  className = '',
  label,
}: InlineEditTagsProps) {
  const {
    isEditing,
    value,
    setValue,
    isSaving,
    error,
    startEditing,
    handleSave,
    handleCancel,
  } = useInlineEdit({ initialValue, onSave });

  const [inputValue, setInputValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const { data: metadata } = useMetadata();
  const allTags = metadata?.tags || [];
  
  // Filter tags to show in dropdown
  const availableTags = allTags.filter(tag => !value.includes(tag));
  const filteredTags = inputValue
    ? availableTags.filter(tag => tag.toLowerCase().includes(inputValue.toLowerCase()))
    : availableTags;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (trimmed && !value.includes(trimmed)) {
      setValue([...value, trimmed]);
    }
    setInputValue('');
    setShowDropdown(false);
  };

  const removeTag = (tagToRemove: string) => {
    setValue(value.filter(tag => tag !== tagToRemove));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setShowDropdown(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (inputValue.trim()) {
        addTag(inputValue);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      if (showDropdown) {
        setShowDropdown(false);
        setInputValue('');
      } else {
        handleCancel();
      }
    } else if (e.key === 'ArrowDown' && filteredTags.length > 0) {
      e.preventDefault();
      // Focus first dropdown item
      const firstItem = dropdownRef.current?.querySelector('button');
      firstItem?.focus();
    }
  };

  if (!isEditing) {
    return (
      <div className={`group relative ${className}`}>
        {label && <div className="text-sm font-medium text-gray-700 mb-2">{label}</div>}
        <div
          onDoubleClick={startEditing}
          className="cursor-pointer hover:bg-purple-50 px-2 py-2 rounded transition-colors min-h-[40px] flex flex-wrap gap-2 group-hover:ring-2 group-hover:ring-purple-200"
        >
          {value.length > 0 ? (
            value.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 rounded-full text-sm font-medium"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-gray-400 text-sm">No tags</span>
          )}
          <svg
            className="w-4 h-4 ml-2 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity self-center"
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
      {label && <div className="text-sm font-medium text-gray-700 mb-2">{label}</div>}
      <div className="space-y-3">
        <div className="border-2 border-purple-300 rounded-lg p-3 min-h-[80px] bg-white">
          {/* Current tags */}
          <div className="flex flex-wrap gap-2 mb-2">
            {value.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-purple-100 to-violet-100 text-purple-700 rounded-full text-sm font-medium"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-2 text-purple-600 hover:text-purple-800 font-bold"
                  title="Remove tag"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          
          {/* Input with dropdown */}
          <div className="relative" ref={dropdownRef}>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={() => setShowDropdown(true)}
                placeholder="Type to search or create a tag..."
                className="flex-1 px-2 py-1 border-0 focus:ring-0 focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="p-1 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded transition-colors"
                title="Show all tags"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>

            {/* Dropdown */}
            {showDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border-2 border-purple-300 rounded-lg shadow-lg max-h-48 overflow-y-auto z-50">
                {filteredTags.length > 0 ? (
                  <div className="py-1">
                    {filteredTags.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => addTag(tag)}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-purple-50 transition-colors flex items-center justify-between group"
                      >
                        <span>{tag}</span>
                        <svg className="w-4 h-4 text-purple-400 opacity-0 group-hover:opacity-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </button>
                    ))}
                  </div>
                ) : inputValue.trim() ? (
                  <div className="py-2 px-3">
                    <button
                      type="button"
                      onClick={() => addTag(inputValue)}
                      className="w-full text-left text-sm text-purple-600 hover:bg-purple-50 px-2 py-2 rounded flex items-center gap-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Create new tag: <strong>"{inputValue}"</strong>
                    </button>
                  </div>
                ) : (
                  <div className="py-3 px-3 text-sm text-gray-500">
                    No tags available. Type to create a new one.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        
        <div className="text-xs text-gray-500 bg-purple-50 px-3 py-2 rounded">
          Click + button or type to add tags. Press Enter to create new tags. Click × to remove.
        </div>
        
        {error && (
          <div className="text-red-600 text-sm bg-red-50 px-3 py-2 rounded">
            {error}
          </div>
        )}
        
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-gradient-to-r from-purple-500 to-violet-500 text-white rounded-lg hover:from-purple-600 hover:to-violet-600 transition-all disabled:opacity-50 font-medium"
          >
            {isSaving ? 'Saving...' : 'Save Tags'}
          </button>
          <button
            type="button"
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
    </div>
  );
}
