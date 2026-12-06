"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock3, FileText, Play, Sparkles, Target, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AgentFigure } from "@/components/agents/AgentFigure";
import { DemoModal } from "@/components/agents/DemoModal";
import { Button, Progress, StatusPill } from "@/components/ui";
import { agentById } from "@/lib/data";
import { useHub } from "@/lib/store";

export function AgentDrawer() {
  const { openAgent, setOpenAgent, runtime, missions } = useHub();
  const [demoOpen, setDemoOpen] = useState(false);
  const agent = openAgent ? agentById(openAgent) : null;

  useEffect(() => {
    if (!openAgent) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !demoOpen && setOpenAgent(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openAgent, demoOpen, setOpenAgent]);

  const rt = agent ? runtime[agent.id] : null;
  const active = agent ? missions.filter((m) => m.agent === agent.id && m.status === "en-cours") : [];

  return (
    <>
      <AnimatePresence>
        {agent && rt && (
          <motion.div className="fixed inset-0 z-[60]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-ink/15" onClick={() => setOpenAgent(null)} />
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-label={`Fiche de ${agent.name}`}
              className="absolute right-0 top-0 flex h-full w-full max-w-[460px] flex-col border-l border-line bg-white shadow-float"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 36 }}
            >
              {/* en-tête */}
              <div className="relative overflow-hidden border-b border-line px-6 pb-5 pt-6" style={{ backgroundColor: agent.soft }}>
                <div className="absolute inset-0 opacity-60" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "14px 14px" }} />
                <button onClick={() => setOpenAgent(null)} className="absolute right-4 top-4 z-10 rounded-lg bg-white/80 p-1.5 text-muted backdrop-blur transition hover:text-ink" aria-label="Fermer la fiche">
                  <X size={18} />
                </button>
                <div className="relative flex items-end gap-5">
                  <div className="grid h-[104px] w-[86px] place-items-end justify-center rounded-2xl bg-white/70 pb-1">
                    <AgentFigure id={agent.id} state={rt.status === "en-mission" ? "working" : "idle"} size={64} />
                  </div>
                  <div className="pb-1">
                    <StatusPill status={rt.status} className="mb-2 bg-white" />
                    <h2 className="font-display text-[30px] font-bold leading-none tracking-[-0.01em] text-ink">{agent.name}</h2>
                    <p className="mt-1.5 text-[13.5px] font-medium text-ink/70">{agent.role}</p>
                  </div>
                </div>
              </div>

              <div className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
                <blockquote className="border-l-2 pl-4 text-[14.5px] leading-relaxed text-ink" style={{ borderColor: agent.accent }}>
                  « {agent.quote} »
                </blockquote>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { icon: Target, label: "Missions en cours", value: active.length },
                    { icon: FileText, label: agent.metricLabel, value: agent.metricValue + rt.tasksDone },
                    { icon: Clock3, label: "Dernière activité", value: rt.lastActivity, small: true },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-line bg-paper p-3">
                      <s.icon size={14} className="text-muted" />
                      <p className={s.small ? "mt-2 font-display text-[14px] font-semibold text-ink" : "mt-2 font-display text-[22px] font-semibold leading-none text-ink"}>{s.value}</p>
                      <p className="mt-1 text-[11.5px] leading-tight text-muted">{s.label}</p>
                    </div>
                  ))}
                </div>

                <section>
                  <h3 className="mb-3 font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">Missions en cours</h3>
                  <div className="space-y-2.5">
                    {active.length === 0 && <p className="text-[13px] text-muted">Aucune mission en cours.</p>}
                    {active.map((m) => (
                      <div key={m.id} className="rounded-xl border border-line p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[13.5px] font-semibold text-ink">{m.name}</p>
                            <p className="text-[12px] text-muted">{m.client}</p>
                          </div>
                          <span className="font-display text-[13px] font-semibold text-ink">{m.progress}%</span>
                        </div>
                        <Progress value={m.progress} color={agent.id === "strategy" ? "#202124" : agent.accent} className="mt-2.5" />
                      </div>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">Mes compétences</h3>
                  <div className="flex flex-wrap gap-2">
                    {agent.skills.map((s) => (
                      <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[12.5px] font-medium text-ink">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: agent.accent }} />
                        {s}
                      </span>
                    ))}
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">Mes dernières missions</h3>
                  <ol className="relative space-y-4 border-l border-line pl-5">
                    {agent.pastMissions.map((m) => (
                      <li key={m.title} className="relative">
                        <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white" style={{ backgroundColor: agent.accent, boxShadow: "0 0 0 1px #E8E9E8" }} />
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="text-[13.5px] font-semibold text-ink">{m.title}</p>
                          <span className="shrink-0 text-[11.5px] text-muted">{m.date}</span>
                        </div>
                        <p className="text-[12px] text-muted">{m.client}</p>
                        <p className="mt-1 text-[12.5px] text-ink/80">→ {m.result}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              </div>

              <div className="flex items-center gap-2.5 border-t border-line bg-white px-6 py-4">
                <Button variant="primary" className="flex-1" onClick={() => setDemoOpen(true)}>
                  <Play size={15} fill="currentColor" /> Lancer une démonstration
                </Button>
                <Link href="/missions" onClick={() => setOpenAgent(null)}>
                  <Button variant="outline" aria-label="Voir les missions">
                    Missions <ArrowRight size={15} />
                  </Button>
                </Link>
              </div>
              <p className="flex items-center justify-center gap-1.5 pb-3 text-[11px] text-muted">
                <Sparkles size={11} /> Démonstration simulée localement — aucune IA connectée
              </p>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      {agent && <DemoModal agentId={agent.id} open={demoOpen} onClose={() => setDemoOpen(false)} />}
    </>
  );
}
