import { Check } from 'lucide-react';

// Square checkbox for the filter panel. The Checkbox in the design system is a
// switch, so the panel needs its own square one.
export default function FilterCheckbox({ label, checked, onChange, meta }) {
  return (
    <label className="flex items-center gap-sm h-[34px] cursor-pointer text-label text-primary">
      <input type="checkbox" checked={checked} onChange={onChange} className="peer sr-only" />
      <span className="w-[20px] h-[20px] shrink-0 rounded-sm border grid place-items-center transition-colors
        peer-focus-visible:ring-2 peer-focus-visible:ring-focus
        peer-checked:bg-accent peer-checked:border-accent
        border-strong bg-surface">
        {checked && <Check size={14} className="text-on-accent" />}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {meta && <span className="text-caption text-secondary">{meta}</span>}
    </label>
  );
}
