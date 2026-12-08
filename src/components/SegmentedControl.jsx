// Figma: Design System > Segmented control (44 high, 4 padding, active segment raised).
// Used by the Drivers tabs and by the Shift field in Add a driver.
export default function SegmentedControl({ options, value, onChange, stretch = false, className = '' }) {
  return (
    <div className={`inline-flex items-center gap-2xs p-2xs rounded-md border border-default bg-canvas/60 ${className}`}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange?.(option.value)}
            className={`h-[36px] px-md rounded-sm text-label whitespace-nowrap transition-colors
              ${stretch ? 'flex-1' : ''}
              ${active
                ? 'bg-raised border border-strong text-primary'
                : 'border border-transparent text-secondary hover:text-primary'}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
