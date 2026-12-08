import { useEffect } from 'react';

// Figma: dialog centered over a dimmed canvas. Closes on Esc and on a backdrop click.
export default function Modal({ open, onClose, width = 'w-[560px]', children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onClose?.(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-lg bg-canvas/80"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}
    >
      <div role="dialog" aria-modal="true" className={`${width} max-w-full bg-surface border border-default rounded-lg`}>
        {children}
      </div>
    </div>
  );
}
