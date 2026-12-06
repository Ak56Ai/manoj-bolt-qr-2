import type { ReactNode } from 'react';

interface TabsProps {
  items: { id: string; label: string; icon: ReactNode }[];
  activeId: string;
  onChange: (id: string) => void;
}

export function Tabs({ items, activeId, onChange }: TabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto rounded-2xl border border-black/10 bg-white p-1.5 shadow-sm">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onChange(item.id)}
          className={`flex min-w-max items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${activeId === item.id ? 'bg-black text-white' : 'text-black/50 hover:bg-lime-50 hover:text-black'}`}
        >
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  );
}
