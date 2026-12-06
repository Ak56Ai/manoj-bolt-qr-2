import type { ReactNode } from 'react';

export function Toast({ children, tone = 'info' }: { children: ReactNode; tone?: 'info' | 'error' | 'success' }) {
  const tones = {
    info: 'border-black/10 bg-white text-black',
    error: 'border-red-200 bg-red-50 text-red-700',
    success: 'border-lime-300 bg-lime-50 text-black',
  };

  return <div className={`rounded-2xl border px-4 py-3 text-sm font-medium ${tones[tone]}`}>{children}</div>;
}
