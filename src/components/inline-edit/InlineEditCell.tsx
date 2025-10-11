'use client';

import { useState, useRef, useEffect } from 'react';

interface InlineEditCellProps {
  value: string | number;
  onSave: (value: string | number) => Promise<void>;
  type?: 'text' | 'number' | 'date';
  className?: string;
  renderValue?: (value: string | number) => React.ReactNode;
}

export default function InlineEditCell({
  value: initialValue,
  onSave,
  type = 'text',
  className = '',
  renderValue,
}: InlineEditCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [isSaving, setIsSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = async () => {
    if (value === initialValue) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      await onSave(value);
      setIsEditing(false);
    } catch (error) {
      console.error('Save failed:', error);
      setValue(initialValue); // Revert
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setValue(initialValue);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    }
  };

  if (!isEditing) {
    return (
      <div
        onDoubleClick={() => setIsEditing(true)}
        className={`cursor-pointer hover:bg-purple-50 px-2 py-1 rounded transition-colors ${className}`}
        title="Double-click to edit"
      >
        {renderValue ? renderValue(value) : value}
      </div>
    );
  }

  return (
    <input
      ref={inputRef}
      type={type}
      value={value}
      onChange={(e) => setValue(type === 'number' ? parseFloat(e.target.value) : e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={handleSave}
      disabled={isSaving}
      className="w-full px-2 py-1 border-2 border-purple-300 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
      step={type === 'number' ? '0.1' : undefined}
    />
  );
}

