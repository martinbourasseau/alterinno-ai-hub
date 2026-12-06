"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play, Route } from "lucide-react";
import { useState } from "react";
import { AgentAvatar, AgentFigure, type FigureState } from "@/components/agents/AgentFigure";
import { AgentScene } from "@/components/scene/AgentScene";
import { useDirector } from "@/components/scene/useDirector";
import { Button, Card, PageHeader, cn } from "@/components/ui";
import { AGENTS, agentById } from "@/lib/data";
import { useHub } from "@/lib/store";

const STATE_META: Record<FigureState, { label: string; color: string }> = {
  idle: { label: "En attente", color: "#B9BCBF" },
  walking: { label: "En déplacement", color: "#202124" },
  working: { label: "Au travail", color: "#40BFC0" },
  interacting: { label: "En échange", color: "#C5234E" },
  completed: { label: "Mission terminée", color: "#FFD333" },
};

export default function EspacePage() {
  const reduced = !!useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [routes, setRoutes] = useState(true);
  const { demoAgent, setOpenAgent } = useHub();
  const { actors, feed, transfer, zone, arrive, beatIndex, total } = useDirector({ paused, reduced, demoAgent });

  return (
    <div>
      <PageHeader
        eyebrow="Espace des agents"
        title="Votre mini-entreprise numérique"
        subtitle="Vos six agents circulent entre leurs postes, la salle de réunion, les archives et le tableau de pilotage. Cliquez sur un agent pour ouvrir sa fiche."
        action={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setRoutes((r) => !r)} aria-pressed={routes} className={cn(routes && "border-ink/20 bg-mist")}>
              <Route size={14} /> Trajectoires
            </Button>
            <Button variant={paused ? "primary" : "dark"} size="sm" onClick={() => setPaused((p) => !p)}>
              {paused ? <Play size={13} fill="currentColor" /> : <Pause size={13} fill="currentColor" />}
              {paused ? "Reprendre" : "Mettre en pause"}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[1fr_340px]">
        <Card className="p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2 w-2">
                {!paused && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-60" />}
                <span className={cn("relative inline-flex h-2 w-2 rounded-full", paused ? "bg-[#B9BCBF]" : "bg-teal")} />
              </span>
              <p className="font-display text-[13px] font-semibold text-ink">{paused ? "Simulation en pause" : "Simulation en direct"}</p>
              <span className="text-[12px] text-muted">· Séquence {Math.max(0, beatIndex) + 1}/{total}</span>
            </div>
            <span className="rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-semibold text-muted">Simulation locale — aucune IA connectée</span>
          </div>
          <div className="overflow-x-auto rounded-[12px] border border-line">
            <div className="min-w-[640px]">
              <AgentScene actors={actors} transfer={transfer} zone={zone} onArrive={arrive} showRoutes={routes} />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 px-1">
            {(Object.keys(STATE_META) as FigureState[]).map((s) => (
              <span key={s} className="inline-flex items-center gap-1.5 text-[12px] text-muted">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATE_META[s].color }} />
                {STATE_META[s].label}
              </span>
            ))}
          </div>
        </Card>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-1 2xl:content-start">
          <Card className="p-4">
            <p className="mb-3 font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">En ce moment</p>
            <ul className="space-y-1">
              {AGENTS.map((a) => {
                const act = actors[a.id];
                const meta = STATE_META[act.state];
                return (
                  <li key={a.id}>
                    <button onClick={() => setOpenAgent(a.id)} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition hover:bg-paper">
                      <AgentAvatar id={a.id} size={30} ring={demoAgent === a.id} />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[12.5px] font-semibold text-ink">{a.name}</p>
                        <AnimatePresence mode="wait">
                          <motion.p key={act.label + act.state} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} className="truncate text-[12px] text-muted">
                            {act.state === "walking" ? `En route · ${act.label}` : act.label}
                          </motion.p>
                        </AnimatePresence>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-paper px-2 py-0.5 text-[10.5px] font-semibold text-muted ring-1 ring-line">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.color }} />
                        {meta.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="flex flex-col p-4">
            <p className="mb-3 font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">Journal en direct</p>
            <ul className="max-h-[340px] space-y-0.5 overflow-y-auto pr-1">
              <AnimatePresence initial={false}>
                {feed.map((f) => {
                  const a = agentById(f.agent);
                  return (
                    <motion.li key={f.id} layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 rounded-lg px-2 py-2">
                      <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: a.accent }} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[12.5px] leading-snug text-ink">{f.text}</p>
                        <p className="text-[11px] text-[#a2a6aa]">{f.at.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </Card>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {AGENTS.map((a) => (
          <button key={a.id} onClick={() => setOpenAgent(a.id)} className="group flex items-center gap-3 rounded-xl border border-line bg-white p-3 text-left shadow-card transition hover:-translate-y-0.5 hover:shadow-float">
            <div className="grid h-12 w-10 place-items-end justify-center rounded-lg" style={{ backgroundColor: a.soft }}>
              <AgentFigure id={a.id} state="idle" size={28} />
            </div>
            <div className="min-w-0">
              <p className="font-display text-[13px] font-bold text-ink">{a.name}</p>
              <p className="truncate text-[11.5px] text-muted">{a.pole}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
