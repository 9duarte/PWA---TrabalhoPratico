import { ratingNames } from '../api/surveys';

/** Escolha de uma nota de 1 a 5, com botões de opção (funciona com o teclado). */
export function RatingInput({ label, name }: { label: string; name: string }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-2 grid grid-cols-5 gap-2">
        {[1, 2, 3, 4, 5].map((value) => (
          <label
            key={value}
            className="btn btn-secondary relative px-0 text-center has-checked:border-amber-800 has-checked:bg-amber-800 has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-amber-700/50"
          >
            <input
              type="radio"
              name={name}
              value={value}
              required
              aria-label={ratingNames[value]}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {value}
          </label>
        ))}
      </div>
      <p aria-hidden="true" className="mt-1 flex justify-between text-xs">
        <span>Muito mau</span>
        <span>Muito bom</span>
      </p>
    </fieldset>
  );
}

/** Nota dada, em estrelas. */
export function Rating({ value }: { value: number }) {
  return (
    <span
      role="img"
      aria-label={`${value} de 5`}
      className="whitespace-nowrap text-amber-700 dark:text-amber-500"
    >
      {'★'.repeat(value) + '☆'.repeat(5 - value)}
    </span>
  );
}
