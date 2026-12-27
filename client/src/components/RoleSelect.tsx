import type { SelectHTMLAttributes } from 'react';
import { roleNames } from '../api/users';

export function RoleSelect({
  all,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { all?: string }) {
  return (
    <select {...props} className="field">
      {all && <option value="">{all}</option>}
      {Object.entries(roleNames).map(([value, name]) => (
        <option key={value} value={value}>
          {name}
        </option>
      ))}
    </select>
  );
}
