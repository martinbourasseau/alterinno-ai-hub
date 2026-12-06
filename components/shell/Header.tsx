"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, ChevronRight, FileText, Menu, Search, Target, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AgentAvatar } from "@/components/agents/AgentFigure";
import { cn } from "@/components/ui";
import { AGENTS, CURRENT_USER } from "@/lib/data";
import { useHub } from "@/lib/store";
import { NAV, NAV_BOTTOM } from "./Sidebar";

function useOutside(ref: React.RefObject<HTMLElement | null>, cb: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && cb();
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [ref, cb]);
}

function timeAgo(t: number) {
  const m = Math.max(0, Math.round((Date.now() - t) / 60000));
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m} min`;
  return `Il y a ${Math.round(m / 60)} h`;
}

function GlobalSearch() {
  const { missions, documents, setOpenAgent } = useHub();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useOutside(box, () => setOpen(false));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const s = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (!s) return null;
    return {
      agents: AGENTS.filter((a) => (a.name + a.specialty).toLowerCase().includes(s)).slice(0, 4),
      missions: missions.filter((m) => (m.name + m.client).toLowerCase().includes(s)).slice(0, 4),
      docs: documents.filter((d) => d.name.toLowerCase().includes(s)).slice(0, 4),
    };
  }, [s, missions, documents]);
  const empty = results && !results.agents.length && !results.missions.length && !results.docs.length;

  return (
    <div ref={box} className="relative hidden w-full max-w-[380px] md:block">
      <label className="flex h-10 items-center gap-2.5 rounded-[10px] border border-line bg-paper px-3 transition focus-within:border-teal/50 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal/15">
        <Search size={16} className="text-muted" />
        <input
          ref={input}
          value={q}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          placeholder="Rechercher un agent, une mission, un document…"
          className="w-full bg-transparent text-[13.5px] outline-none placeholder:text-[#9a9ea2]"
        />
        <kbd className="hidden rounded-md border border-line bg-white px-1.5 font-sans text-[10.5px] font-semibold text-muted lg:block">⌘K</kbd>
      </label>
      <AnimatePresence>
        {open && results && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-xl border border-line bg-white p-1.5 shadow-float">
            {empty && <p className="px-3 py-6 text-center text-[13px] text-muted">Aucun résultat pour « {q} »</p>}
            {results.agents.length > 0 && <p className="px-3 pb-1 pt-2 font-display text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">Agents</p>}
            {results.agents.map((a) => (
              <button key={a.id} onClick={() => { setOpenAgent(a.id); setOpen(false); setQ(""); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-paper">
                <AgentAvatar id={a.id} size={26} />
                <span className="font-display text-[13px] font-semibold">{a.name}</span>
                <span className="truncate text-[12px] text-muted">{a.specialty}</span>
              </button>
            ))}
            {results.missions.length > 0 && <p className="px-3 pb-1 pt-2 font-display text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">Missions</p>}
            {results.missions.map((m) => (
              <button key={m.id} onClick={() => { router.push(`/missions?q=${encodeURIComponent(m.name)}`); setOpen(false); setQ(""); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-paper">
                <Target size={15} className="shrink-0 text-muted" />
                <span className="truncate text-[13px] font-medium">{m.name}</span>
                <span className="ml-auto shrink-0 text-[11.5px] text-muted">{m.client}</span>
              </button>
            ))}
            {results.docs.length > 0 && <p className="px-3 pb-1 pt-2 font-display text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">Documents</p>}
            {results.docs.map((d) => (
              <button key={d.id} onClick={() => { router.push(`/documents?q=${encodeURIComponent(d.name)}`); setOpen(false); setQ(""); }} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-paper">
                <FileText size={15} className="shrink-0 text-muted" />
                <span className="truncate text-[13px] font-medium">{d.name}</span>
                <span className="ml-auto shrink-0 text-[11px] font-semibold text-muted">{d.format}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Notifications() {
  const { notifications, markAllRead } = useHub();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useOutside(box, () => setOpen(false));
  const unread = notifications.filter((n) => !n.read).length;
  const [, force] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => force((x) => x + 1), 30000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="relative grid h-10 w-10 place-items-center rounded-[10px] border border-line bg-white text-ink transition hover:bg-paper" aria-label={`Notifications (${unread} non lues)`}>
        <Bell size={17} />
        <AnimatePresence>
          {unread > 0 && (
            <motion.span key={unread} initial={{ scale: 0.4 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-berry px-1 font-display text-[10px] font-bold text-white ring-2 ring-white">
              {unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4 }} className="absolute right-0 top-12 z-50 w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-line bg-white shadow-float">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="font-display text-[14px] font-semibold">Notifications</p>
              <button onClick={markAllRead} className="text-[12px] font-semibold text-teal-ink hover:underline">
                Tout marquer comme lu
              </button>
            </div>
            <div className="max-h-[380px] overflow-y-auto">
              {notifications.map((n) => (
                <div key={n.id} className={cn("flex gap-3 border-b border-line px-4 py-3 last:border-0", !n.read && "bg-[#FDF7F8]")}>
                  {n.agent ? <AgentAvatar id={n.agent} size={32} /> : <div className="h-8 w-8 rounded-full bg-mist" />}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[13px] font-semibold text-ink">{n.title}</p>
                      {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-berry" />}
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-snug text-muted">{n.body}</p>
                    <p className="mt-1 text-[11px] text-[#a2a6aa]">{timeAgo(n.at)}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="border-t border-line bg-paper px-4 py-2 text-center text-[11px] text-muted">Notifications simulées pour la démonstration</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function UserMenu() {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useOutside(box, () => setOpen(false));
  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-[10px] py-1 pl-1 pr-2 transition hover:bg-paper" aria-label="Menu utilisateur">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-ink font-display text-[14px] font-semibold text-white">{CURRENT_USER.initials}</div>
        <div className="hidden text-left lg:block">
          <p className="text-[13px] font-semibold leading-tight text-ink">{CURRENT_USER.firstName}</p>
          <p className="text-[11.5px] leading-tight text-muted">Directrice</p>
        </div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="absolute right-0 top-12 z-50 w-56 rounded-xl border border-line bg-white p-1.5 shadow-float">
            <div className="px-3 py-2">
              <p className="text-[13px] font-semibold">{CURRENT_USER.firstName}</p>
              <p className="text-[12px] text-muted">{CURRENT_USER.role}</p>
            </div>
            <div className="my-1 border-t border-line" />
            <Link href="/parametres" onClick={() => setOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[13px] hover:bg-paper">
              <User size={15} className="text-muted" /> Profil et paramètres
            </Link>
            <p className="px-3 py-2 text-[11.5px] text-muted">Session de démonstration — aucune connexion réelle.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const { setMobileNav } = useHub();
  const item = [...NAV, ...NAV_BOTTOM].find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)));
  return (
    <header className="sticky top-0 z-30 flex h-[68px] items-center gap-4 border-b border-line bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <button onClick={() => setMobileNav(true)} className="grid h-10 w-10 place-items-center rounded-[10px] border border-line md:hidden" aria-label="Ouvrir le menu">
        <Menu size={18} />
      </button>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-[11.5px] font-medium text-muted">
          <span className="hidden font-display font-semibold tracking-[0.08em] sm:inline">AI HUB</span>
          <ChevronRight size={12} className="hidden sm:block" />
          <span className="truncate">{item?.label ?? "Alterinno"}</span>
        </div>
        <p className="truncate font-display text-[17px] font-semibold leading-tight tracking-[-0.01em] text-ink">{item?.label ?? "Alterinno AI Hub"}</p>
      </div>
      <div className="ml-auto flex items-center gap-2.5">
        <GlobalSearch />
        <span className="hidden items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-semibold text-muted 2xl:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-sun" /> Mode démonstration
        </span>
        <Notifications />
        <UserMenu />
      </div>
    </header>
  );
}
