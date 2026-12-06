"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { AgentAvatar } from "@/components/agents/AgentFigure";
import { StatusPill } from "@/components/ui";
import type { Agent } from "@/lib/data";
import { useHub } from "@/lib/store";

export function AgentCard({ agent, index = 0 }: { agent: Agent; index?: number }) {
  const { runtime, missions, setOpenAgent } = useHub();
  const active = missions.filter((m) => m.agent === agent.id && m.status === "en-cours").length;
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.04 * index, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col rounded-xl2 border border-line bg-white p-4 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-[#dcdedc] hover:shadow-float"
    >
      <span className="absolute inset-x-4 top-0 h-[2px] rounded-b-full opacity-0 transition-opacity group-hover:opacity-100" style={{ backgroundColor: agent.accent }} />
      <div className="flex items-start justify-between gap-3">
        <AgentAvatar id={agent.id} size={44} />
        <StatusPill status={runtime[agent.id].status} />
      </div>
      <p className="mt-3 font-display text-[16px] font-bold tracking-[0.01em] text-ink">{agent.name}</p>
      <p className="text-[12.5px] font-semibold" style={{ color: agent.ink }}>
        {agent.specialty}
      </p>
      <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-snug text-muted">{agent.short}</p>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <p className="text-[12px] text-muted">
          <span className="font-display text-[14px] font-semibold text-ink">{active}</span> mission{active > 1 ? "s" : ""} en cours
        </p>
        <button
          onClick={() => setOpenAgent(agent.id)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[12.5px] font-semibold text-ink transition hover:bg-mist"
          aria-label={`Accéder à ${agent.name}`}
        >
          Accéder <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </button>
      </div>
    </motion.div>
  );
}
