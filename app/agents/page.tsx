"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { AgentFigure } from "@/components/agents/AgentFigure";
import { Button, Chip, EmptyState, PageHeader, SearchInput, StatusPill, cn } from "@/components/ui";
import { AGENTS, type Agent } from "@/lib/data";
import { useHub } from "@/lib/store";

// proportions variées : grille « bento »
const SPANS = ["lg:col-span-2 lg:row-span-2", "lg:col-span-2", "lg:col-span-1", "lg:col-span-1", "lg:col-span-2", "lg:col-span-2"];

function BentoCard({ agent, span, large }: { agent: Agent; span: string; large: boolean }) {
  const { runtime, missions, setOpenAgent } = useHub();
  const active = missions.filter((m) => m.agent === agent.id && m.status === "en-cours");
  const compact = span.includes("col-span-1");
  const done = missions.filter((m) => m.agent === agent.id && m.status === "terminee").length;
  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className={cn("group relative flex min-h-[220px] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-shadow hover:shadow-float", span)}
    >
      <div className={cn("relative flex items-end justify-between overflow-hidden px-5 pt-5", large ? "h-[200px]" : "h-[120px]")} style={{ backgroundColor: agent.soft }}>
        <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "radial-gradient(#ffffff 1.2px, transparent 1.2px)", backgroundSize: "14px 14px" }} />
        <div className="relative self-start">
          <StatusPill status={runtime[agent.id].status} className="bg-white" />
          <p className="mt-2 text-[11.5px] font-semibold uppercase tracking-[0.12em]" style={{ color: agent.ink }}>
            {agent.pole}
          </p>
        </div>
        <div className="relative -mb-1">
          <AgentFigure id={agent.id} state={large ? "working" : "idle"} size={large ? 96 : 52} />
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className={cn("font-display font-bold tracking-[0.01em] text-ink", large ? "text-[26px]" : "text-[18px]")}>{agent.name}</h3>
          <span className="text-[12px] text-muted">{agent.missionsTotal} missions réalisées</span>
        </div>
        <p className="text-[13px] font-semibold" style={{ color: agent.ink }}>
          {agent.specialty}
        </p>
        <p className={cn("mt-2 text-muted", large ? "text-[14px]" : "line-clamp-2 text-[12.5px]")}>{large ? agent.quote : agent.short}</p>
        {large && (
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {agent.tasks.map((t) => (
              <li key={t} className="flex items-center gap-2 text-[12.5px] text-ink">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: agent.accent }} /> {t}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex gap-4 text-[12px] text-muted">
            <span className="whitespace-nowrap">
              <b className="font-display text-[14px] text-ink">{active.length}</b> en cours
            </span>
            {!compact && (
              <span className="whitespace-nowrap">
                <b className="font-display text-[14px] text-ink">{done}</b> terminée{done > 1 ? "s" : ""}
              </span>
            )}
          </div>
          <Button size="sm" variant={large ? "primary" : "outline"} onClick={() => setOpenAgent(agent.id)}>
            {large ? <Play size={12} fill="currentColor" /> : null}
            Voir la fiche {!large && <ArrowUpRight size={13} />}
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

export default function AgentsPage() {
  const { runtime } = useHub();
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState<string | null>(null);
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    return AGENTS.filter(
      (a) =>
        (!s || (a.name + a.specialty + a.short + a.skills.join(" ")).toLowerCase().includes(s)) &&
        (!spec || a.specialty === spec) &&
        (!onlyAvailable || runtime[a.id].status === "disponible"),
    );
  }, [q, spec, onlyAvailable, runtime]);

  return (
    <div>
      <PageHeader eyebrow="Mes agents" title="Une équipe, six expertises" subtitle="Retrouvez chaque agent, sa spécialité, ses missions en cours et sa fiche détaillée." />
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Rechercher un agent ou une compétence…" className="lg:w-[320px]" />
        <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:order-last lg:w-full lg:flex-wrap lg:overflow-visible lg:pb-0">
          <Chip active={!spec} onClick={() => setSpec(null)}>
            Toutes les spécialités
          </Chip>
          {AGENTS.map((a) => (
            <Chip key={a.id} active={spec === a.specialty} onClick={() => setSpec(spec === a.specialty ? null : a.specialty)} color={a.accent}>
              {a.specialty}
            </Chip>
          ))}
        </div>
        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-[13px] font-semibold text-ink lg:ml-auto">
          <button role="switch" aria-checked={onlyAvailable} onClick={() => setOnlyAvailable((v) => !v)} className={cn("relative h-5 w-9 rounded-full transition-colors", onlyAvailable ? "bg-teal" : "bg-[#D9DCDA]")}>
            <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform", onlyAvailable ? "translate-x-[18px]" : "translate-x-0.5")} />
          </button>
          Disponibles uniquement
        </label>
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line">
          <EmptyState title="Aucun agent ne correspond" body="Modifiez votre recherche ou retirez un filtre pour retrouver vos agents." />
        </div>
      ) : (
        <motion.div layout className="grid auto-rows-auto grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {list.map((a, i) => {
              const filtered = list.length !== AGENTS.length;
              const span = filtered ? "lg:col-span-2" : SPANS[i];
              return <BentoCard key={a.id} agent={a} span={span} large={!filtered && i === 0} />;
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
