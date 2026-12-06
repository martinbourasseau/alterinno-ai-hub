"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Clock, MoreHorizontal, PauseCircle, PlayCircle, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { AgentAvatar } from "@/components/agents/AgentFigure";
import { Button, Card, Chip, EmptyState, Modal, PageHeader, Progress, SearchInput, cn, formatDate } from "@/components/ui";
import { AGENTS, MISSION_STATUS_LABEL, agentById, type AgentId, type Mission, type MissionStatus } from "@/lib/data";
import { useHub } from "@/lib/store";

const TABS: { id: MissionStatus | "all"; label: string }[] = [
  { id: "en-cours", label: "En cours" },
  { id: "en-attente", label: "En attente" },
  { id: "terminee", label: "Terminées" },
  { id: "all", label: "Toutes" },
];

const STATUS_STYLE: Record<MissionStatus, string> = {
  "en-cours": "bg-sun-soft text-sun-ink",
  "en-attente": "bg-mist text-muted",
  terminee: "bg-teal-soft text-teal-ink",
};

function RowMenu({ m }: { m: Mission }) {
  const { updateMission, toast } = useHub();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const set = (status: MissionStatus) => {
    updateMission(m.id, { status, progress: status === "terminee" ? 100 : status === "en-cours" ? Math.max(m.progress, 5) : m.progress });
    toast({ title: "Statut mis à jour", body: `${m.name} → ${MISSION_STATUS_LABEL[status]}`, tone: "success" });
    setOpen(false);
  };
  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setOpen((o) => !o)} className="rounded-lg p-1.5 text-muted transition hover:bg-mist hover:text-ink" aria-label="Actions">
        <MoreHorizontal size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute right-0 top-9 z-20 w-48 rounded-xl border border-line bg-white p-1.5 shadow-float">
            {m.status !== "en-cours" && (
              <button onClick={() => set("en-cours")} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] hover:bg-paper">
                <PlayCircle size={15} className="text-muted" /> Démarrer
              </button>
            )}
            {m.status !== "en-attente" && (
              <button onClick={() => set("en-attente")} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] hover:bg-paper">
                <PauseCircle size={15} className="text-muted" /> Mettre en attente
              </button>
            )}
            {m.status !== "terminee" && (
              <button onClick={() => set("terminee")} className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] hover:bg-paper">
                <CheckCircle2 size={15} className="text-teal" /> Marquer terminée
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NewMissionModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addMission, toast, notify } = useHub();
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const [agent, setAgent] = useState<AgentId>("memo");
  const [expected, setExpected] = useState("");
  const submit = () => {
    if (!name.trim()) return;
    addMission({ name: name.trim(), client: client.trim() || "Interne Alterinno", agent, status: "en-attente", progress: 0, expected: expected.trim() || "À préciser" });
    toast({ title: "Mission créée", body: `Confiée à ${agentById(agent).name} (démonstration locale)`, tone: "success" });
    notify({ title: "Nouvelle mission", body: `« ${name.trim()} » a été confiée à ${agentById(agent).name}.`, agent });
    setName("");
    setClient("");
    setExpected("");
    onClose();
  };
  const field = "mt-1.5 h-10 w-full rounded-[10px] border border-line px-3 text-[13.5px] outline-none transition focus:border-teal/60 focus:ring-2 focus:ring-teal/15";
  return (
    <Modal open={open} onClose={onClose} title="Nouvelle mission" subtitle="La mission est ajoutée localement, pour la démonstration.">
      <div className="space-y-4">
        <label className="block text-[12.5px] font-semibold text-ink">
          Nom de la mission
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex. Diagnostic du service accueil" className={field} autoFocus />
        </label>
        <label className="block text-[12.5px] font-semibold text-ink">
          Client
          <input value={client} onChange={(e) => setClient(e.target.value)} placeholder="Ex. Clinique des Tilleuls" className={field} />
        </label>
        <div>
          <p className="text-[12.5px] font-semibold text-ink">Agent responsable</p>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {AGENTS.map((a) => (
              <button key={a.id} onClick={() => setAgent(a.id)} className={cn("flex items-center gap-2 rounded-[10px] border p-2 text-left transition", agent === a.id ? "border-ink bg-paper" : "border-line hover:bg-paper")}>
                <AgentAvatar id={a.id} size={24} />
                <span className="font-display text-[11.5px] font-semibold">{a.name}</span>
              </button>
            ))}
          </div>
        </div>
        <label className="block text-[12.5px] font-semibold text-ink">
          Résultat attendu
          <input value={expected} onChange={(e) => setExpected(e.target.value)} placeholder="Ex. Rapport de 5 pages et plan d'action" className={field} />
        </label>
      </div>
      <div className="mt-6 flex justify-end gap-2.5">
        <Button variant="ghost" onClick={onClose}>
          Annuler
        </Button>
        <Button variant="primary" onClick={submit} disabled={!name.trim()}>
          Créer la mission
        </Button>
      </div>
    </Modal>
  );
}

function MissionDetail({ m, onClose }: { m: Mission | null; onClose: () => void }) {
  const { setOpenAgent } = useHub();
  const a = m ? agentById(m.agent) : null;
  return (
    <Modal open={!!m} onClose={onClose} title={m?.name ?? ""} subtitle={m ? `${m.id} · ${m.client}` : ""}>
      {m && a && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] text-muted">Statut</p>
              <span className={cn("mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[12px] font-semibold", STATUS_STYLE[m.status])}>{MISSION_STATUS_LABEL[m.status]}</span>
            </div>
            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] text-muted">Créée le</p>
              <p className="mt-1.5 text-[13.5px] font-semibold">{formatDate(m.created)}</p>
            </div>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-[12.5px]">
              <span className="font-semibold">Progression</span>
              <span className="font-display font-semibold">{m.progress}%</span>
            </div>
            <Progress value={m.progress} color={m.agent === "strategy" ? "#202124" : a.accent} />
          </div>
          <div className="rounded-xl bg-paper p-4">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Résultat attendu</p>
            <p className="mt-1 text-[14px] text-ink">{m.expected}</p>
          </div>
          <button onClick={() => { onClose(); setOpenAgent(a.id); }} className="flex w-full items-center gap-3 rounded-xl border border-line p-3 text-left transition hover:bg-paper">
            <AgentAvatar id={a.id} size={36} />
            <div>
              <p className="font-display text-[13.5px] font-semibold">{a.name}</p>
              <p className="text-[12px] text-muted">{a.role}</p>
            </div>
            <span className="ml-auto text-[12.5px] font-semibold text-ink">Voir la fiche →</span>
          </button>
        </div>
      )}
    </Modal>
  );
}

function MissionsInner() {
  const { missions } = useHub();
  const params = useSearchParams();
  const [tab, setTab] = useState<MissionStatus | "all">(params.get("q") ? "all" : "en-cours");
  const [q, setQ] = useState(params.get("q") ?? "");
  const [agent, setAgent] = useState<AgentId | null>(null);
  const [creating, setCreating] = useState(false);
  const [detail, setDetail] = useState<Mission | null>(null);

  const counts = useMemo(() => ({ "en-cours": 0, "en-attente": 0, terminee: 0, all: missions.length, ...missions.reduce((acc, m) => ({ ...acc, [m.status]: (acc[m.status] ?? 0) + 1 }), {} as Record<string, number>) }), [missions]);

  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    return missions.filter((m) => (tab === "all" || m.status === tab) && (!agent || m.agent === agent) && (!s || (m.name + m.client + m.expected).toLowerCase().includes(s)));
  }, [missions, tab, q, agent]);

  return (
    <div>
      <PageHeader
        eyebrow="Missions"
        title="Pilotage des missions"
        subtitle="Suivez l'avancement des missions confiées à vos agents, de la demande au résultat."
        action={
          <Button variant="primary" onClick={() => setCreating(true)}>
            <Plus size={16} /> Nouvelle mission
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-3 gap-3 sm:max-w-xl">
        {(["en-cours", "en-attente", "terminee"] as MissionStatus[]).map((s) => (
          <Card key={s} className="p-4">
            <p className="text-[12px] text-muted">{({ "en-cours": "En cours", "en-attente": "En attente", terminee: "Terminées" } as const)[s]}</p>
            <p className="mt-1 font-display text-[26px] font-semibold leading-none tabular">{counts[s]}</p>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <div className="flex gap-1 rounded-[10px] bg-mist p-1">
            {TABS.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={cn("relative rounded-[8px] px-3 py-1.5 text-[12.5px] font-semibold transition", tab === t.id ? "text-ink" : "text-muted hover:text-ink")}>
                {tab === t.id && <motion.span layoutId="mission-tab" className="absolute inset-0 rounded-[8px] bg-white shadow-card" />}
                <span className="relative">
                  {t.label} <span className="text-muted">{counts[t.id]}</span>
                </span>
              </button>
            ))}
          </div>
          <SearchInput value={q} onChange={setQ} placeholder="Rechercher une mission ou un client…" className="lg:ml-auto lg:w-[300px]" />
        </div>
        <div className="flex gap-2 overflow-x-auto border-b border-line px-4 py-3">
          <Chip active={!agent} onClick={() => setAgent(null)}>
            Tous les agents
          </Chip>
          {AGENTS.map((a) => (
            <Chip key={a.id} active={agent === a.id} onClick={() => setAgent(agent === a.id ? null : a.id)} color={a.accent}>
              {a.name}
            </Chip>
          ))}
        </div>

        {list.length === 0 ? (
          <EmptyState title="Aucune mission" body="Aucune mission ne correspond à ces critères. Essayez un autre filtre." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left">
              <thead>
                <tr className="border-b border-line text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                  <th className="px-5 py-3 font-semibold">Mission</th>
                  <th className="px-3 py-3 font-semibold">Agent</th>
                  <th className="px-3 py-3 font-semibold">Création</th>
                  <th className="px-3 py-3 font-semibold">Statut</th>
                  <th className="w-[180px] px-3 py-3 font-semibold">Progression</th>
                  <th className="px-3 py-3 font-semibold">Résultat attendu</th>
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                <AnimatePresence initial={false}>
                  {list.map((m) => {
                    const a = agentById(m.agent);
                    return (
                      <motion.tr key={m.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDetail(m)} className="cursor-pointer border-b border-line text-[13px] transition-colors last:border-0 hover:bg-paper">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-ink">{m.name}</p>
                          <p className="text-[12px] text-muted">
                            {m.id} · {m.client}
                          </p>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className="inline-flex items-center gap-2">
                            <AgentAvatar id={m.agent} size={24} />
                            <span className="font-display text-[12px] font-semibold">{a.name}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3.5 text-muted">
                          <span className="inline-flex items-center gap-1.5">
                            <Clock size={13} /> {formatDate(m.created)}
                          </span>
                        </td>
                        <td className="px-3 py-3.5">
                          <span className={cn("inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold", STATUS_STYLE[m.status])}>{MISSION_STATUS_LABEL[m.status]}</span>
                        </td>
                        <td className="px-3 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <Progress value={m.progress} color={m.agent === "strategy" ? "#202124" : a.accent} />
                            <span className="w-9 text-right font-display text-[12px] font-semibold tabular">{m.progress}%</span>
                          </div>
                        </td>
                        <td className="max-w-[240px] truncate px-3 py-3.5 text-muted">{m.expected}</td>
                        <td className="px-3 py-3.5">
                          <RowMenu m={m} />
                        </td>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <NewMissionModal open={creating} onClose={() => setCreating(false)} />
      <MissionDetail m={detail} onClose={() => setDetail(null)} />
    </div>
  );
}

export default function MissionsPage() {
  return (
    <Suspense>
      <MissionsInner />
    </Suspense>
  );
}
