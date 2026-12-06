"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Bot, FileText, ListChecks, Target } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AgentAvatar, AgentFigure } from "@/components/agents/AgentFigure";
import { AgentCard } from "@/components/dashboard/AgentCard";
import { Button, Card, SectionTitle, Sparkline, cn } from "@/components/ui";
import { AGENTS, CURRENT_USER, STATS, WEEK_DAYS, agentById } from "@/lib/data";
import { useHub } from "@/lib/store";

function StatCard({ label, value, unit, note, icon: Icon, children, i }: { label: string; value: number; unit: string; note: string; icon: typeof Bot; children: React.ReactNode; i: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
      <Card className="flex h-full flex-col p-5">
        <div className="flex items-center justify-between">
          <p className="font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-paper text-muted ring-1 ring-line">
            <Icon size={14} />
          </div>
        </div>
        <div className="mt-4 flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-[40px] font-semibold leading-none tracking-[-0.03em] text-ink tabular">{value}</p>
            <p className="mt-1.5 text-[12.5px] text-muted">{unit}</p>
          </div>
          <div className="pb-1">{children}</div>
        </div>
        <p className="mt-4 border-t border-line pt-3 text-[12px] text-muted">{note}</p>
      </Card>
    </motion.div>
  );
}

function ActivityHeatmap() {
  const [hover, setHover] = useState<{ a: number; d: number } | null>(null);
  const max = Math.max(...AGENTS.flatMap((a) => a.weekly));
  const totals = WEEK_DAYS.map((_, d) => AGENTS.reduce((s, a) => s + a.weekly[d], 0));
  const maxTotal = Math.max(...totals);
  return (
    <div>
      <div className="overflow-x-auto">
        <div className="min-w-[520px]">
          <div className="mb-3 grid grid-cols-[120px_repeat(7,1fr)_56px] items-end gap-1.5">
            <span />
            {totals.map((t, d) => (
              <div key={d} className="flex h-14 flex-col items-center justify-end gap-1">
                <span className="font-display text-[11px] font-semibold text-muted tabular">{t}</span>
                <motion.div className="w-full max-w-[28px] rounded-[4px] bg-ink/85" initial={{ height: 0 }} animate={{ height: `${(t / maxTotal) * 34}px` }} transition={{ delay: 0.2 + d * 0.04, duration: 0.6, ease: [0.22, 1, 0.36, 1] }} />
              </div>
            ))}
            <span className="pb-0.5 text-right text-[11px] text-muted">Total</span>
          </div>
          {AGENTS.map((a, ai) => (
            <div key={a.id} className="mb-1.5 grid grid-cols-[120px_repeat(7,1fr)_56px] items-center gap-1.5">
              <div className="flex items-center gap-2">
                <AgentAvatar id={a.id} size={22} />
                <span className="font-display text-[12px] font-semibold text-ink">{a.name}</span>
              </div>
              {a.weekly.map((v, d) => {
                const isH = hover?.a === ai && hover?.d === d;
                return (
                  <div key={d} className="relative" onMouseEnter={() => setHover({ a: ai, d })} onMouseLeave={() => setHover(null)}>
                    <div
                      className={cn("h-7 rounded-[6px] transition-transform", isH && "scale-[1.06]")}
                      style={{ backgroundColor: v === 0 ? "#F4F5F4" : a.id === "strategy" ? `rgba(32,33,36,${0.12 + (v / max) * 0.75})` : `${a.accent}${Math.round((0.18 + (v / max) * 0.82) * 255).toString(16).padStart(2, "0")}` }}
                    />
                    {isH && (
                      <div className="pointer-events-none absolute bottom-[calc(100%+6px)] left-1/2 z-10 w-max -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-[11px] text-white">
                        {a.name} · {WEEK_DAYS[d]} : {v} tâche{v > 1 ? "s" : ""}
                      </div>
                    )}
                  </div>
                );
              })}
              <span className="text-right font-display text-[13px] font-semibold text-ink tabular">{a.weekly.reduce((s, v) => s + v, 0)}</span>
            </div>
          ))}
          <div className="mt-1 grid grid-cols-[120px_repeat(7,1fr)_56px] gap-1.5">
            <span />
            {WEEK_DAYS.map((d) => (
              <span key={d} className="text-center text-[11px] font-medium text-muted">
                {d}
              </span>
            ))}
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  const { history, runtime, setOpenAgent } = useHub();
  const today = useMemo(() => new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }), []);
  const recent = history.slice(0, 5);
  const available = AGENTS.filter((a) => runtime[a.id].status !== "veille").length;

  return (
    <div>
      {/* en-tête */}
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-3 inline-flex items-center gap-2 font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-ink">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" /> Alterinno AI Workspace
          </p>
          <h1 className="font-display text-[36px] font-semibold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[44px]">Bonjour {CURRENT_USER.firstName}.</h1>
          <p className="mt-2 max-w-xl text-[15px] text-muted">Voici ce qui se passe au sein de votre environnement intelligent.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="mr-1 text-[13px] capitalize text-muted">{today}</span>
          <Link href="/missions">
            <Button variant="outline">Voir les missions</Button>
          </Link>
          <Link href="/espace">
            <Button variant="primary">
              Ouvrir l&apos;espace des agents <ArrowRight size={15} />
            </Button>
          </Link>
        </div>
      </div>

      {/* statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard i={0} label="Agents actifs" value={STATS.agents} unit="agents disponibles" note={`${available} opérationnels · 1 en veille`} icon={Bot}>
          <div className="flex -space-x-2">
            {AGENTS.map((a) => (
              <div key={a.id} className="rounded-full ring-2 ring-white">
                <AgentAvatar id={a.id} size={24} />
              </div>
            ))}
          </div>
        </StatCard>
        <StatCard i={1} label="Missions en cours" value={STATS.missions} unit="missions" note="+3 depuis lundi · 5 en attente" icon={Target}>
          <Sparkline data={STATS.trends.missions} color="#202124" width={96} height={38} />
        </StatCard>
        <StatCard i={2} label="Documents analysés" value={STATS.documents} unit="documents" note="+9 aujourd'hui · par MEMO" icon={FileText}>
          <Sparkline data={STATS.trends.documents} color="#40BFC0" width={96} height={38} />
        </StatCard>
        <StatCard i={3} label="Tâches terminées" value={STATS.tasks} unit="tâches ce mois-ci" note="Objectif mensuel : 48 tâches" icon={ListChecks}>
          <div className="relative h-11 w-11">
            <svg viewBox="0 0 44 44" className="h-11 w-11 -rotate-90">
              <circle cx="22" cy="22" r="18" fill="none" stroke="#F4F5F4" strokeWidth="5" />
              <motion.circle cx="22" cy="22" r="18" fill="none" stroke="#FFD333" strokeWidth="5" strokeLinecap="round" strokeDasharray={113.1} initial={{ strokeDashoffset: 113.1 }} animate={{ strokeDashoffset: 113.1 * (1 - 36 / 48) }} transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }} />
            </svg>
            <span className="absolute inset-0 grid place-items-center font-display text-[10.5px] font-semibold">75%</span>
          </div>
        </StatCard>
      </div>

      {/* équipe + activité */}
      <div className="mt-10 grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <section>
          <SectionTitle
            title="Votre équipe intelligente"
            hint="Six agents spécialisés, prêts à intervenir sur vos missions."
            action={
              <Link href="/agents" className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink hover:underline">
                Tous les agents <ArrowUpRight size={14} />
              </Link>
            }
          />
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {AGENTS.map((a, i) => (
              <AgentCard key={a.id} agent={a} index={i} />
            ))}
          </div>
        </section>

        <section>
          <SectionTitle
            title="Activité récente"
            action={
              <Link href="/historique" className="inline-flex items-center gap-1 text-[13px] font-semibold text-ink hover:underline">
                Historique <ArrowUpRight size={14} />
              </Link>
            }
          />
          <Card className="p-2">
            <ul>
              {recent.map((e, i) => {
                const a = agentById(e.agent);
                return (
                  <motion.li key={e.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i }}>
                    <button onClick={() => setOpenAgent(e.agent)} className="flex w-full gap-3 rounded-xl p-3 text-left transition hover:bg-paper">
                      <AgentAvatar id={e.agent} size={34} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] font-semibold leading-snug text-ink">{e.title}</p>
                        <p className="mt-0.5 truncate text-[12px] text-muted">{e.detail}</p>
                      </div>
                      <span className="shrink-0 pt-0.5 text-[11px] text-[#a2a6aa]">
                        {new Date(e.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </button>
                    {i < recent.length - 1 && <div className="mx-3 border-t border-line" />}
                  </motion.li>
                );
              })}
            </ul>
          </Card>

          <Link href="/espace" className="group mt-4 block">
            <Card className="relative overflow-hidden p-5 transition group-hover:shadow-float">
              <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "radial-gradient(#E6E8E6 1px, transparent 1px)", backgroundSize: "16px 16px" }} />
              <div className="relative">
                <p className="flex items-center gap-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-ink">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal" /> En direct
                </p>
                <p className="mt-1.5 font-display text-[16px] font-semibold text-ink">Voir vos agents au travail</p>
                <div className="mt-4 flex items-end justify-between">
                  {AGENTS.map((a, i) => (
                    <AgentFigure key={a.id} id={a.id} state={i % 3 === 0 ? "working" : i % 3 === 1 ? "idle" : "interacting"} size={30} />
                  ))}
                </div>
                <div className="mt-2 h-px bg-line" />
                <p className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-semibold text-ink">
                  Ouvrir l&apos;espace des agents <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                </p>
              </div>
            </Card>
          </Link>
        </section>
      </div>

      {/* activité des agents */}
      <section className="mt-10">
        <SectionTitle title="Activité des agents" hint="Tâches réalisées par agent sur les 7 derniers jours." />
        <Card className="p-5 sm:p-6">
          <ActivityHeatmap />
        </Card>
      </section>
    </div>
  );
}
