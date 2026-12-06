interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-3 text-sm font-medium text-black/70">
      <span className={`flex h-6 w-11 rounded-full p-1 transition-colors ${checked ? 'bg-black' : 'bg-black/15'}`}>
        <span className={`h-4 w-4 rounded-full bg-lime-300 transition-transform ${checked ? 'translate-x-5' : ''}`} />
      </span>
      {label}
    </button>
  );
}
