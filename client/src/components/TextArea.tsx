import type { TextareaHTMLAttributes } from 'react';

/** Campo de texto com várias linhas e etiqueta. */
export function TextArea({
  label,
  ...textarea
}: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <textarea rows={5} {...textarea} className="field" />
    </label>
  );
}
