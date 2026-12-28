import { useContext } from 'react';
import { ThemeContext } from '../contexts/ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <button type="button" onClick={toggleTheme} className="btn btn-secondary text-sm">
      {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
    </button>
  );
}
