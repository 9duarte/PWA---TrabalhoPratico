import type { InputHTMLAttributes } from 'react';

/** Campo de formulário com etiqueta. */
export function Field({
  label,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input {...input} className="field" />
    </label>
  );
}
