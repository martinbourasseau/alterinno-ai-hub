"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Inbox, X } from "lucide-react";
import { useEffect, type ButtonHTMLAttributes, type ReactNode } from "react";
import { STATUS_LABEL, type AgentStatus } from "@/lib/data";
import { useHub } from "@/lib/store";

export const cn = clsx;

export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-xl2 border border-line bg-white shadow-card", className)} {...rest}>
      {children}
    </div>
  );
}

export function SectionTitle({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        {hint && <p className="mt-0.5 text-[13px] text-muted">{hint}</p>}
      </div>
      {action}
    </div>
  );
}

type BtnVariant = "primary" | "dark" | "ghost" | "outline";
export function Button({
  variant = "outline",
  size = "md",
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: "sm" | "md" }) {
  return (
    <button
      className={cn(
        "inline-flex select-none items-center whitespace-nowrap justify-center gap-2 rounded-[10px] font-sans font-semibold transition-[background,box-shadow,transform,color] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/60",
        size === "sm" ? "h-8 px-3 text-[12.5px]" : "h-10 px-4 text-[13.5px]",
        variant === "primary" && "bg-sun text-ink shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)] hover:bg-[#FFDB55]",
        variant === "dark" && "bg-ink text-white hover:bg-[#33353a]",
        variant === "ghost" && "text-ink hover:bg-mist",
        variant === "outline" && "border border-line bg-white text-ink hover:border-[#d6d8d6] hover:bg-paper",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

const STATUS_STYLE: Record<AgentStatus, { dot: string; text: string; bg: string }> = {
  disponible: { dot: "bg-teal", text: "text-teal-ink", bg: "bg-teal-soft" },
  "en-mission": { dot: "bg-sun", text: "text-sun-ink", bg: "bg-sun-soft" },
  veille: { dot: "bg-[#B9BCBF]", text: "text-muted", bg: "bg-mist" },
};

export function StatusPill({ status, className }: { status: AgentStatus; className?: string }) {
  const s = STATUS_STYLE[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-semibold", s.bg, s.text, className)}>
      <span className={cn("relative h-1.5 w-1.5 rounded-full", s.dot)}>
        {status === "en-mission" && <span className="absolute inset-0 animate-ping rounded-full bg-sun opacity-70 motion-reduce:hidden" />}
      </span>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-md border border-line bg-paper px-2 py-0.5 text-[11.5px] font-medium text-muted", className)}>{children}</span>;
}

export function Progress({ value, color = "#40BFC0", className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-mist", className)}>
      <motion.div
        className="h-full rounded-full"
        style={{ backgroundColor: color }}
        initial={{ width: 0 }}
        animate={{ width: `${value}%` }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function Sparkline({ data, color = "#40BFC0", width = 120, height = 36, fill = true }: { data: number[]; color?: string; width?: number; height?: number; fill?: boolean }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - 3 - ((v - min) / (max - min || 1)) * (height - 8)]);
  const d = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const gid = `sg-${color.replace("#", "")}-${width}`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={`${d} L${width},${height} L0,${height} Z`} fill={`url(#${gid})`} />}
      <path d={d} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2.75" fill="white" stroke={color} strokeWidth="1.75" />
    </svg>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  width = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            className={cn("relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl border border-line bg-white shadow-float sm:rounded-2xl", width)}
            initial={{ y: 24, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
              <div>
                <h3 className="font-display text-[17px] font-semibold text-ink">{title}</h3>
                {subtitle && <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p>}
              </div>
              <button onClick={onClose} className="-mr-2 rounded-lg p-1.5 text-muted transition hover:bg-mist hover:text-ink" aria-label="Fermer">
                <X size={18} />
              </button>
            </div>
            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-3 grid h-11 w-11 place-items-center rounded-xl border border-line bg-paper text-muted">
        <Inbox size={20} />
      </div>
      <p className="font-display text-[15px] font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-xs text-[13px] text-muted">{body}</p>
    </div>
  );
}

export function Toaster() {
  const { toasts, dismissToast } = useHub();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[90] flex w-[340px] max-w-[calc(100vw-2.5rem)] flex-col gap-2">
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24 }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-white p-3.5 shadow-float"
          >
            <CheckCircle2 size={18} className={t.tone === "success" ? "mt-0.5 text-teal" : "mt-0.5 text-muted"} />
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] font-semibold text-ink">{t.title}</p>
              {t.body && <p className="mt-0.5 text-[12.5px] text-muted">{t.body}</p>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="text-muted hover:text-ink" aria-label="Fermer">
              <X size={15} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export function SearchInput({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label className={cn("flex h-10 items-center gap-2 rounded-[10px] border border-line bg-white px-3 transition focus-within:border-teal/60 focus-within:ring-2 focus-within:ring-teal/15", className)}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#73777C" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full bg-transparent text-[13.5px] text-ink outline-none placeholder:text-[#9a9ea2]" />
      {value && (
        <button onClick={() => onChange("")} className="text-muted hover:text-ink" aria-label="Effacer">
          <X size={14} />
        </button>
      )}
    </label>
  );
}

export function Chip({ active, onClick, children, color }: { active?: boolean; onClick?: () => void; children: ReactNode; color?: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[12.5px] font-semibold transition",
        active ? "border-ink bg-ink text-white" : "border-line bg-white text-muted hover:border-[#d3d5d3] hover:text-ink",
      )}
    >
      {color && <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />}
      {children}
    </button>
  );
}

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="mb-2 font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-ink">{eyebrow}</p>}
        <h1 className="font-display text-[28px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[32px]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[14.5px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
}
