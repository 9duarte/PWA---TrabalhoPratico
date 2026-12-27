import type { SelectHTMLAttributes } from 'react';

interface Props extends SelectHTMLAttributes<HTMLSelectElement> {
  /** Valor → texto mostrado. */
  options: Record<string, string>;
  /** Texto da opção sem valor, se existir. */
  empty?: string;
}

export function Select({ options, empty, ...props }: Props) {
  return (
    <select {...props} className="field">
      {empty !== undefined && <option value="">{empty}</option>}
      {Object.entries(options).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </select>
  );
}
