// Figma: filter bar pill (48 high, radius 10, icon + label).
export default function FilterPill({ icon: Icon, label, open = false, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center gap-xs h-tap-min px-lg rounded-md border text-body font-medium text-primary
        hover:bg-raised ${open ? 'border-strong bg-raised' : 'border-default bg-surface'}`}
      {...props}
    >
      <Icon size={16} />
      <span dir="ltr">{label}</span>
    </button>
  );
}
