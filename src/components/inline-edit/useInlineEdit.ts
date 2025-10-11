import { useState, useCallback, useEffect } from 'react';

interface UseInlineEditProps<T> {
  initialValue: T;
  onSave: (value: T) => Promise<void>;
  onCancel?: () => void;
}

export function useInlineEdit<T>({ initialValue, onSave, onCancel }: UseInlineEditProps<T>) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState<T>(initialValue);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Update value when initialValue changes
  useEffect(() => {
    if (!isEditing) {
      setValue(initialValue);
    }
  }, [initialValue, isEditing]);

  const startEditing = useCallback(() => {
    setIsEditing(true);
    setError(null);
  }, []);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    setError(null);
    
    try {
      await onSave(value);
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setIsSaving(false);
    }
  }, [value, onSave]);

  const handleCancel = useCallback(() => {
    setValue(initialValue);
    setIsEditing(false);
    setError(null);
    onCancel?.();
  }, [initialValue, onCancel]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCancel();
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSave();
    }
  }, [handleCancel, handleSave]);

  return {
    isEditing,
    value,
    setValue,
    isSaving,
    error,
    startEditing,
    handleSave,
    handleCancel,
    handleKeyDown,
  };
}

