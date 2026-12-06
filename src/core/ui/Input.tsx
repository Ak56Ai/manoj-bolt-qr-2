import { forwardRef, type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, id, className = '', ...props },
  ref,
) {
  return (
    <label className="block space-y-2" htmlFor={id}>
      <span className="flex items-center justify-between text-sm font-semibold text-black/80">
        {label}
        {hint && <span className="text-xs font-normal text-black/40">{hint}</span>}
      </span>
      <input
        ref={ref}
        id={id}
        className={`h-12 w-full rounded-2xl border border-black/10 bg-white px-4 text-sm text-black outline-none transition placeholder:text-black/30 focus:border-black focus:ring-4 focus:ring-lime-200 ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''} ${className}`}
        {...props}
      />
      {error && <span className="block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
});
