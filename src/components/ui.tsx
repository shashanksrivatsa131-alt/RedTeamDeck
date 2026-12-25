import { ReactNode } from "react";

export function Chip({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={`chip ${className}`}>{children}</span>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-2">
      <h2 className="text-[15px] font-bold tracking-tight">{children}</h2>
      {right}
    </div>
  );
}

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-1.5 rounded-full bg-surface2 border border-edge overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: "linear-gradient(90deg, var(--accent), var(--accent-2))" }}
      />
    </div>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="card p-8 text-center">
      <div className="font-semibold mb-1">{title}</div>
      {hint && <div className="text-[13px] text-muted">{hint}</div>}
    </div>
  );
}

export function PageHeader({
  eyebrow, title, desc, chips, actions,
}: { eyebrow?: string; title: string; desc?: string; chips?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5">
      {eyebrow && <div className="text-[10px] uppercase tracking-widest text-muted mb-1.5">{eyebrow}</div>}
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-black tracking-tight">{title}</h1>
        {chips}
        <div className="ml-auto flex gap-2">{actions}</div>
      </div>
      {desc && <p className="text-muted text-[13.5px] leading-relaxed max-w-3xl mt-2">{desc}</p>}
    </div>
  );
}
