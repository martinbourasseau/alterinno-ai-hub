"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, FileText, Loader2, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AgentFigure } from "@/components/agents/AgentFigure";
import { Button, Modal, Progress } from "@/components/ui";
import { agentById, type AgentId } from "@/lib/data";
import { useHub } from "@/lib/store";

type Phase = "ready" | "running" | "done";

export function DemoModal({ agentId, open, onClose }: { agentId: AgentId; open: boolean; onClose: () => void }) {
  const agent = agentById(agentId);
  const { setDemoAgent, setAgentStatus, completeDemo, toast } = useHub();
  const [phase, setPhase] = useState<Phase>("ready");
  const [step, setStep] = useState(0);
  const timer = useRef<number | null>(null);
  const steps = agent.demo.steps;
  const color = agent.id === "strategy" ? "#202124" : agent.accent;

  const clear = () => {
    if (timer.current) window.clearInterval(timer.current);
    timer.current = null;
  };

  useEffect(() => clear, []);

  useEffect(() => {
    if (!open) {
      clear();
      if (phase === "running") {
        setDemoAgent(null);
        setAgentStatus(agentId, agentById(agentId).status);
      }
      setPhase("ready");
      setStep(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const start = () => {
    setPhase("running");
    setStep(0);
    setDemoAgent(agentId);
    setAgentStatus(agentId, "en-mission");
    let i = 0;
    timer.current = window.setInterval(() => {
      i += 1;
      if (i >= steps.length) {
        clear();
        setStep(steps.length);
        setPhase("done");
        setDemoAgent(null);
        completeDemo(agentId);
        toast({ title: `${agent.name} a terminé`, body: agent.demo.outputTitle + " (simulation)", tone: "success" });
        return;
      }
      setStep(i);
    }, 1150);
  };

  const pct = phase === "done" ? 100 : Math.round((step / steps.length) * 100);

  return (
    <Modal open={open} onClose={onClose} title={`Démonstration — ${agent.name}`} subtitle={agent.demo.title} width="max-w-xl">
      <div className="flex items-center gap-4 rounded-xl border border-line bg-paper p-4">
        <div className="grid h-16 w-14 place-items-end justify-center rounded-xl" style={{ backgroundColor: agent.soft }}>
          <AgentFigure id={agentId} state={phase === "running" ? "working" : phase === "done" ? "completed" : "idle"} size={40} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">{agent.demo.inputLabel}</p>
          <p className="mt-1 flex items-center gap-2 truncate text-[13.5px] font-semibold text-ink">
            <FileText size={15} className="shrink-0 text-muted" /> {agent.demo.inputFile}
          </p>
          <p className="mt-0.5 text-[12px] text-muted">Fichier fictif — données de démonstration</p>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between text-[12.5px]">
          <span className="font-semibold text-ink">{phase === "ready" ? "Prêt à démarrer" : phase === "running" ? "Traitement en cours…" : "Terminé"}</span>
          <span className="font-display font-semibold text-ink">{pct}%</span>
        </div>
        <Progress value={pct} color={color} />
        <ul className="mt-4 space-y-1">
          {steps.map((s, i) => {
            const done = phase === "done" || i < step;
            const current = phase === "running" && i === step;
            return (
              <li key={s} className="flex items-center gap-3 rounded-lg px-2 py-1.5">
                <span
                  className="grid h-5 w-5 shrink-0 place-items-center rounded-full border text-white transition-colors"
                  style={{ backgroundColor: done ? color : "#fff", borderColor: done ? color : current ? color : "#E8E9E8" }}
                >
                  {done ? <Check size={12} strokeWidth={3} /> : current ? <Loader2 size={12} className="animate-spin" style={{ color }} /> : null}
                </span>
                <span className={done || current ? "text-[13.5px] font-medium text-ink" : "text-[13.5px] text-muted"}>{s}</span>
              </li>
            );
          })}
        </ul>
      </div>

      <AnimatePresence>
        {phase === "done" && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-xl border p-4" style={{ borderColor: `${agent.accent}66`, backgroundColor: agent.soft }}>
            <p className="font-display text-[14px] font-semibold text-ink">{agent.demo.outputTitle}</p>
            <ul className="mt-2 space-y-1.5">
              {agent.demo.output.map((o, i) => (
                <motion.li key={o} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.12 }} className="flex gap-2 text-[13px] text-ink">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} /> {o}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-6 flex justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose}>
          Fermer
        </Button>
        {phase === "ready" && (
          <Button variant="primary" onClick={start}>
            <Play size={14} fill="currentColor" /> Démarrer
          </Button>
        )}
        {phase === "done" && (
          <Button variant="dark" onClick={start}>
            <RotateCcw size={14} /> Rejouer
          </Button>
        )}
      </div>
    </Modal>
  );
}
