// Small pieces shared by the admin pages
export const primaryButton =
  'inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-bold text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';
export const quietButton =
  'inline-flex h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-border bg-card px-5 text-base font-semibold hover:border-primary disabled:cursor-not-allowed disabled:opacity-50';
export const listCard = 'divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card';

export function PageHeader({ title, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
      <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function ErrorNote({ children }) {
  return children ? <p role="alert" className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-base font-medium text-rose-700">{children}</p> : null;
}

export function EmptyNote({ children }) {
  return <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center text-base text-muted-foreground">{children}</div>;
}

/** options: [{ key, label, count? }] */
export function Segmented({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full rounded-full border border-border bg-card p-1">
      {options.map((o) => (
        <button
          key={o.key}
          type="button"
          onClick={() => onChange(o.key)}
          aria-pressed={value === o.key}
          className={`h-10 cursor-pointer rounded-full px-3 text-base whitespace-nowrap sm:px-4 ${
            value === o.key ? 'bg-primary font-bold text-primary-foreground' : 'font-medium hover:text-primary'
          }`}
        >
          {o.label}
          {o.count > 0 && <span className="ml-1.5 tabular-nums opacity-80">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
