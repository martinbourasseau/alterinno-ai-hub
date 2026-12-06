"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bot, FileText, History, LayoutGrid, LifeBuoy, Settings, Sparkles, Target, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui";
import { CURRENT_USER } from "@/lib/data";
import { useHub } from "@/lib/store";

export const NAV = [
  { href: "/", label: "Vue d'ensemble", icon: LayoutGrid },
  { href: "/espace", label: "Espace des agents", icon: Sparkles, live: true },
  { href: "/agents", label: "Mes agents", icon: Users },
  { href: "/missions", label: "Missions", icon: Target },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/historique", label: "Historique", icon: History },
];

export const NAV_BOTTOM = [
  { href: "/parametres", label: "Paramètres", icon: Settings },
  { href: "/aide", label: "Aide", icon: LifeBuoy },
];

function NavItem({ href, label, icon: Icon, live, compact, onClick }: { href: string; label: string; icon: typeof Bot; live?: boolean; compact?: boolean; onClick?: () => void }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      onClick={onClick}
      title={compact ? label : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-[10px] px-3 text-[13.5px] font-semibold transition-colors",
        compact && "justify-center px-0",
        active ? "bg-mist text-ink" : "text-muted hover:bg-paper hover:text-ink",
      )}
    >
      {active && <motion.span layoutId={compact ? "nav-accent-c" : "nav-accent"} className="absolute left-0 top-2.5 h-5 w-[3px] rounded-r-full bg-teal" />}
      <Icon size={17} strokeWidth={active ? 2.2 : 1.9} className={active ? "text-ink" : "text-[#8b8f93] group-hover:text-ink"} />
      {!compact && <span className="font-display tracking-[-0.005em]">{label}</span>}
      {live && !compact && (
        <span className="ml-auto flex items-center gap-1 rounded-full bg-teal-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-ink">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal motion-reduce:animate-none" /> Live
        </span>
      )}
    </Link>
  );
}

function SidebarContent({ compact, onNavigate }: { compact?: boolean; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex h-[68px] items-center", compact ? "justify-center px-2" : "px-5")}>
        <Link href="/" onClick={onNavigate} className="block" aria-label="Alterinno — Vue d'ensemble">
          {compact ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/brand/alterinno-logo.png" alt="Alterinno" className="h-auto w-[54px]" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/brand/alterinno-logo.png" alt="Alterinno" className="h-[34px] w-auto" />
          )}
        </Link>
      </div>
      {!compact && (
        <div className="mx-5 mb-4 flex items-center justify-between rounded-[10px] border border-line bg-paper px-3 py-2">
          <div>
            <p className="font-display text-[11px] font-bold tracking-[0.14em] text-ink">AI HUB</p>
            <p className="text-[11px] text-muted">Espace de travail</p>
          </div>
          <span className="rounded-md bg-white px-1.5 py-0.5 font-display text-[10px] font-semibold text-muted ring-1 ring-line">V1</span>
        </div>
      )}
      <nav className={cn("flex flex-col gap-0.5", compact ? "px-2.5" : "px-3")} aria-label="Navigation principale">
        {!compact && <p className="mb-1.5 px-3 font-display text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#a2a6aa]">Espace</p>}
        {NAV.map((n) => (
          <NavItem key={n.href} {...n} compact={compact} onClick={onNavigate} />
        ))}
      </nav>
      <div className="mt-auto">
        <div className={cn("mx-3 my-3 border-t border-line", compact && "mx-2.5")} />
        <nav className={cn("flex flex-col gap-0.5", compact ? "px-2.5" : "px-3")} aria-label="Paramètres">
          {NAV_BOTTOM.map((n) => (
            <NavItem key={n.href} {...n} compact={compact} onClick={onNavigate} />
          ))}
        </nav>
        <div className={cn("m-3 flex items-center gap-3 rounded-xl border border-line p-2.5", compact && "justify-center border-0 p-1")}>
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink font-display text-[14px] font-semibold text-white">{CURRENT_USER.initials}</div>
          {!compact && (
            <div className="min-w-0">
              <p className="truncate text-[13px] font-semibold text-ink">{CURRENT_USER.firstName}</p>
              <p className="truncate text-[11.5px] text-muted">{CURRENT_USER.role}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const { mobileNav, setMobileNav } = useHub();
  return (
    <>
      {/* desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-line bg-white xl:block">
        <SidebarContent />
      </aside>
      {/* tablette : version compacte */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[72px] border-r border-line bg-white md:block xl:hidden">
        <SidebarContent compact />
      </aside>
      {/* mobile */}
      <AnimatePresence>
        {mobileNav && (
          <motion.div className="fixed inset-0 z-[65] md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/25" onClick={() => setMobileNav(false)} />
            <motion.aside
              className="absolute inset-y-0 left-0 w-[272px] border-r border-line bg-white shadow-float"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
            >
              <button onClick={() => setMobileNav(false)} className="absolute right-3 top-5 rounded-lg p-1.5 text-muted hover:bg-mist" aria-label="Fermer le menu">
                <X size={18} />
              </button>
              <SidebarContent onNavigate={() => setMobileNav(false)} />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
