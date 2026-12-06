import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) {
  const variants = {
    primary: 'bg-lime-300 text-black shadow-[4px_4px_0_0_rgba(0,0,0,0.85)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_rgba(0,0,0,0.85)]',
    secondary: 'border border-black/15 bg-white text-black hover:bg-lime-50',
    ghost: 'text-black/60 hover:bg-black/5 hover:text-black',
    dark: 'bg-black text-white shadow-[4px_4px_0_0_#b8d532] hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#b8d532]',
  };
  const sizes = {
    sm: 'min-h-9 px-3 text-xs',
    md: 'min-h-11 px-5 text-sm',
    lg: 'min-h-14 px-7 text-base',
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
