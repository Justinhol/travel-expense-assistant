import { useState } from 'react';
import type { InteractiveData } from '../../types';

interface Props {
  data: InteractiveData;
  onSubmit: (value: string) => void;
  disabled?: boolean;
}

export default function InteractiveForm({ data, onSubmit, disabled }: Props) {
  const [value, setValue] = useState('');

  const handleSubmit = () => {
    if (!value.trim()) return;
    const form = data.inputForm?.[0];
    if (form) {
      onSubmit(JSON.stringify({ [form.key]: value.trim() }));
    } else {
      onSubmit(value.trim());
    }
  };

  const field = data.inputForm?.[0];

  return (
    <div className="flex justify-start">
      <div className="max-w-[85%] w-full bg-white rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
        {data.description && (
          <p className="text-sm text-gray-700 mb-3 whitespace-pre-wrap">
            {data.description}
          </p>
        )}

        {field && (
          <label className="block text-xs font-medium text-gray-500 mb-1.5">
            {field.label}
            {field.required !== false && <span className="text-danger ml-0.5">*</span>}
          </label>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSubmit();
            }}
            placeholder={field?.label ? `请输入${field.label}` : '请输入...'}
            className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-50"
            autoFocus
            disabled={disabled}
          />
          <button
            onClick={handleSubmit}
            disabled={disabled || !value.trim()}
            className="shrink-0 btn-primary text-sm py-2 px-5 disabled:opacity-50"
          >
            提交
          </button>
        </div>
      </div>
    </div>
  );
}
