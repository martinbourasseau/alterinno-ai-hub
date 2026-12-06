"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { AgentAvatar } from "@/components/agents/AgentFigure";
import { Card, Chip, EmptyState, PageHeader, cn } from "@/components/ui";
import { AGENTS, HISTORY_TYPE_LABEL, agentById, type AgentId, type HistoryType } from "@/lib/data";
import { useHub } from "@/lib/store";

const PERIODS = [
  { id: "today", label: "Aujourd'hui", days: 0 },
  { id: "7", label: "7 jours", days: 7 },
  { id: "30", label: "30 jours", days: 30 },
  { id: "all", label: "Tout", days: 9999 },
] as const;

function dayLabel(d: Date) {
  const today = new Date();
  const diff = Math.round((new Date(today.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return "Hier";
  return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

export default function HistoriquePage() {
  const { history, setOpenAgent } = useHub();
  const [agent, setAgent] = useState<AgentId | null>(null);
  const [type, setType] = useState<HistoryType | null>(null);
  const [period, setPeriod] = useState<(typeof PERIODS)[number]["id"]>("all");

  const groups = useMemo(() => {
    const p = PERIODS.find((x) => x.id === period)!;
    const now = new Date();
    const start = new Date(now.toDateString()).getTime() - p.days * 86400000;
    const filtered = history.filter((e) => (!agent || e.agent === agent) && (!type || e.type === type) && new Date(e.at).getTime() >= start);
    const map = new Map<string, typeof filtered>();
    for (const e of filtered) {
      const k = new Date(e.at).toDateString();
      map.set(k, [...(map.get(k) ?? []), e]);
    }
    return [...map.entries()];
  }, [history, agent, type, period]);

  return (
    <div>
      <PageHeader eyebrow="Historique" title="Journal des activités" subtitle="Toutes les actions réalisées par vos agents, dans l'ordre chronologique." />

      <Card className="mb-6 space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="w-16 text-[12px] font-semibold text-muted">Période</span>
          <div className="flex gap-1 rounded-[10px] bg-mist p-1">
            {PERIODS.map((p) => (
              <button key={p.id} onClick={() => setPeriod(p.id)} className={cn("relative rounded-[8px] px-3 py-1 text-[12.5px] font-semibold", period === p.id ? "text-ink" : "text-muted hover:text-ink")}>
                {period === p.id && <motion.span layoutId="period" className="absolute inset-0 rounded-[8px] bg-white shadow-card" />}
                <span className="relative">{p.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="w-16 shrink-0 text-[12px] font-semibold text-muted">Agent</span>
          <Chip active={!agent} onClick={() => setAgent(null)}>
            Tous
          </Chip>
          {AGENTS.map((a) => (
            <Chip key={a.id} active={agent === a.id} onClick={() => setAgent(agent === a.id ? null : a.id)} color={a.accent}>
              {a.name}
            </Chip>
          ))}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto">
          <span className="w-16 shrink-0 text-[12px] font-semibold text-muted">Type</span>
          <Chip active={!type} onClick={() => setType(null)}>
            Tous
          </Chip>
          {(Object.keys(HISTORY_TYPE_LABEL) as HistoryType[]).map((t) => (
            <Chip key={t} active={type === t} onClick={() => setType(type === t ? null : t)}>
              {HISTORY_TYPE_LABEL[t]}
            </Chip>
          ))}
        </div>
      </Card>

      {groups.length === 0 ? (
        <Card>
          <EmptyState title="Aucune activité" body="Aucune activité ne correspond à ces filtres sur la période choisie." />
        </Card>
      ) : (
        <div className="space-y-8">
          <AnimatePresence initial={false}>
            {groups.map(([day, events]) => (
              <motion.section key={day} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <h2 className="mb-3 font-display text-[13px] font-semibold capitalize text-muted">{dayLabel(new Date(day))}</h2>
                <ol className="relative ml-[17px] border-l border-line">
                  {events.map((e, i) => {
                    const a = agentById(e.agent);
                    return (
                      <motion.li key={e.id} layout initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }} className="relative pb-3 pl-8 last:pb-0">
                        <span className="absolute -left-[17px] top-3">
                          <AgentAvatar id={e.agent} size={34} />
                        </span>
                        <button onClick={() => setOpenAgent(e.agent)} className="flex w-full flex-col gap-1 rounded-xl border border-line bg-white p-4 text-left shadow-card transition hover:shadow-float sm:flex-row sm:items-center sm:gap-4">
                          <div className="min-w-0 flex-1">
                            <p className="text-[13.5px] font-semibold text-ink">{e.title}</p>
                            <p className="mt-0.5 text-[12.5px] text-muted">{e.detail}</p>
                          </div>
                          <span className="inline-flex w-max items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold" style={{ backgroundColor: a.soft, color: a.ink }}>
                            {HISTORY_TYPE_LABEL[e.type]}
                          </span>
                          <span className="shrink-0 font-display text-[12px] font-semibold text-muted tabular">{new Date(e.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ol>
              </motion.section>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
