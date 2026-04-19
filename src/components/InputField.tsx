import { ChangeEvent } from 'react';

interface InputFieldProps {
  label: string;
  value: string;
  onChange: (next: string) => void;
  hint?: string;
  type?: 'text' | 'number' | 'date';
}

export function InputField({ label, value, onChange, hint, type = 'number' }: InputFieldProps) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">{label}</span>
      <input
        className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-soft outline-none transition focus:border-slate-500"
        type={type}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
      />
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </label>
  );
}
