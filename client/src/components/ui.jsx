import { classNames } from '../lib/format';

export function Badge({ children, tone = 'blue', className = '' }) {
  const tones = {
    blue: 'bg-accent-blue/15 text-accent-blue',
    cyan: 'bg-accent-cyan/15 text-accent-cyan',
    violet: 'bg-accent-violet/15 text-accent-violet',
    green: 'bg-emerald-500/15 text-emerald-400',
    red: 'bg-rose-500/15 text-rose-400',
    slate: 'bg-white/10 text-slate-300',
    amber: 'bg-amber-500/15 text-amber-400',
  };
  return <span className={classNames('chip', tones[tone], className)}>{children}</span>;
}

export function Card({ children, className = '', hover = false }) {
  return <div className={classNames('card p-5', hover && 'card-hover', className)}>{children}</div>;
}

export function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-4">
      <div>
        <h2 className="text-lg font-bold text-white">{title}</h2>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Spinner({ className = '' }) {
  return (
    <span
      className={classNames(
        'inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white',
        className
      )}
    />
  );
}

export function EmptyState({ icon, title, hint, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      <div className="text-3xl mb-3 opacity-80">{icon}</div>
      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      {hint && <p className="text-sm text-slate-500 mt-1 max-w-xs">{hint}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-up"
      onClick={onClose}
    >
      <div
        className="card w-full max-w-md p-6 animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-white">{title}</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-white text-xl leading-none">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function DemoBadge() {
  return (
    <span className="chip bg-amber-500/15 text-amber-400 border border-amber-500/20">
      ● Sandbox Demo
    </span>
  );
}
