"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AGENTS,
  DOCUMENTS,
  HISTORY,
  MISSIONS,
  type AgentId,
  type AgentStatus,
  type DocItem,
  type HistoryEvent,
  type HistoryType,
  type Mission,
} from "./data";

export interface Notification {
  id: string;
  title: string;
  body: string;
  agent?: AgentId;
  at: number;
  read: boolean;
}

export interface Toast {
  id: string;
  title: string;
  body?: string;
  tone?: "default" | "success";
}

interface AgentRuntime {
  status: AgentStatus;
  tasksDone: number;
  lastActivity: string;
}

interface HubState {
  runtime: Record<AgentId, AgentRuntime>;
  setAgentStatus: (id: AgentId, status: AgentStatus) => void;
  missions: Mission[];
  addMission: (m: Omit<Mission, "id" | "created">) => void;
  updateMission: (id: string, patch: Partial<Mission>) => void;
  documents: DocItem[];
  addDocuments: (files: { name: string; size: number }[]) => void;
  history: HistoryEvent[];
  pushHistory: (e: { agent: AgentId; type: HistoryType; title: string; detail: string }) => void;
  notifications: Notification[];
  notify: (n: { title: string; body: string; agent?: AgentId }) => void;
  markAllRead: () => void;
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
  openAgent: AgentId | null;
  setOpenAgent: (id: AgentId | null) => void;
  demoAgent: AgentId | null;
  setDemoAgent: (id: AgentId | null) => void;
  completeDemo: (id: AgentId) => void;
  mobileNav: boolean;
  setMobileNav: (v: boolean) => void;
}

const HubContext = createContext<HubState | null>(null);

let uid = 0;
const nextId = (p: string) => `${p}-${Date.now().toString(36)}-${++uid}`;

const initialRuntime = () =>
  Object.fromEntries(
    AGENTS.map((a) => [a.id, { status: a.status, tasksDone: 0, lastActivity: a.lastActivity }]),
  ) as Record<AgentId, AgentRuntime>;

const EXT: Record<string, DocItem["format"]> = { pdf: "PDF", docx: "DOCX", doc: "DOCX", xlsx: "XLSX", xls: "XLSX", csv: "XLSX", pptx: "PPTX", ppt: "PPTX", txt: "TXT", md: "TXT" };

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

export function HubProvider({ children }: { children: ReactNode }) {
  const [runtime, setRuntime] = useState(initialRuntime);
  const [missions, setMissions] = useState<Mission[]>(MISSIONS);
  const [documents, setDocuments] = useState<DocItem[]>(DOCUMENTS);
  const [history, setHistory] = useState<HistoryEvent[]>(HISTORY);
  const [notifications, setNotifications] = useState<Notification[]>(() => [
    { id: "n1", title: "Synthèse disponible", body: "MEMO a terminé l'analyse du dossier « Projet de service 2026 ».", agent: "memo", at: Date.now() - 4 * 60_000, read: false },
    { id: "n2", title: "Échéance proche", body: "FLOW signale 4 actions à échéance cette semaine.", agent: "flow", at: Date.now() - 38 * 60_000, read: false },
    { id: "n3", title: "Compte rendu prêt", body: "MINUTES a préparé le compte rendu du COPIL du 4 décembre.", agent: "minutes", at: Date.now() - 70 * 60_000, read: true },
  ]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [openAgent, setOpenAgent] = useState<AgentId | null>(null);
  const [demoAgent, setDemoAgent] = useState<AgentId | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const timers = useRef<number[]>([]);

  const dismissToast = useCallback((id: string) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const toast = useCallback(
    (t: Omit<Toast, "id">) => {
      const id = nextId("t");
      setToasts((list) => [...list.slice(-2), { ...t, id }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast],
  );

  const notify = useCallback((n: { title: string; body: string; agent?: AgentId }) => {
    setNotifications((list) => [{ ...n, id: nextId("n"), at: Date.now(), read: false }, ...list].slice(0, 20));
  }, []);

  const markAllRead = useCallback(() => setNotifications((l) => l.map((n) => ({ ...n, read: true }))), []);

  const pushHistory = useCallback((e: { agent: AgentId; type: HistoryType; title: string; detail: string }) => {
    setHistory((h) => [{ ...e, id: nextId("H"), at: new Date().toISOString() }, ...h]);
  }, []);

  const setAgentStatus = useCallback((id: AgentId, status: AgentStatus) => {
    setRuntime((r) => ({ ...r, [id]: { ...r[id], status } }));
  }, []);

  const addMission = useCallback((m: Omit<Mission, "id" | "created">) => {
    setMissions((list) => {
      const max = Math.max(...list.map((x) => Number(x.id.split("-")[1])));
      return [{ ...m, id: `M-${max + 1}`, created: new Date().toISOString().slice(0, 10) }, ...list];
    });
  }, []);

  const updateMission = useCallback((id: string, patch: Partial<Mission>) => {
    setMissions((list) => list.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const addDocuments = useCallback(
    (files: { name: string; size: number }[]) => {
      const created: DocItem[] = files.map((f) => {
        const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
        return {
          id: nextId("D"),
          name: f.name.replace(/\.[^.]+$/, ""),
          format: EXT[ext] ?? "PDF",
          size: formatSize(f.size),
          date: new Date().toISOString().slice(0, 10),
          agent: "memo",
          category: "Procédures",
          status: "en-file",
          summary: "Document ajouté localement pour la démonstration. Aucun fichier n'est envoyé.",
          local: true,
        };
      });
      setDocuments((d) => [...created, ...d]);
      created.forEach((doc, i) => {
        timers.current.push(
          window.setTimeout(() => {
            setDocuments((d) => d.map((x) => (x.id === doc.id ? { ...x, status: "en-cours" } : x)));
          }, 1200 + i * 500),
          window.setTimeout(() => {
            setDocuments((d) =>
              d.map((x) =>
                x.id === doc.id
                  ? { ...x, status: "analyse", summary: "Analyse simulée par MEMO : structure détectée, 3 sections clés et 5 informations extraites. Données de démonstration." }
                  : x,
              ),
            );
            notify({ title: "Document analysé", body: `MEMO a analysé « ${doc.name} » (simulation).`, agent: "memo" });
          }, 4200 + i * 900),
        );
      });
    },
    [notify],
  );

  const completeDemo = useCallback(
    (id: AgentId) => {
      const agent = AGENTS.find((a) => a.id === id)!;
      setRuntime((r) => ({ ...r, [id]: { ...r[id], status: "disponible", tasksDone: r[id].tasksDone + 1, lastActivity: "À l'instant" } }));
      notify({ title: `${agent.name} a terminé sa démonstration`, body: agent.demo.outputTitle + " — " + agent.demo.output[0], agent: id });
      const typeMap: Record<AgentId, HistoryType> = { memo: "analyse", minutes: "synthese", organize: "diagnostic", formation: "formation", strategy: "decision", flow: "planification" };
      pushHistory({ agent: id, type: typeMap[id], title: `${agent.name} — ${agent.demo.title.toLowerCase()}`, detail: `Démonstration : ${agent.demo.inputFile}` });
    },
    [notify, pushHistory],
  );

  const value = useMemo<HubState>(
    () => ({
      runtime, setAgentStatus, missions, addMission, updateMission, documents, addDocuments, history, pushHistory,
      notifications, notify, markAllRead, toasts, toast, dismissToast, openAgent, setOpenAgent, demoAgent, setDemoAgent,
      completeDemo, mobileNav, setMobileNav,
    }),
    [runtime, setAgentStatus, missions, addMission, updateMission, documents, addDocuments, history, pushHistory, notifications, notify, markAllRead, toasts, toast, dismissToast, openAgent, demoAgent, completeDemo, mobileNav],
  );

  return <HubContext.Provider value={value}>{children}</HubContext.Provider>;
}

export function useHub() {
  const ctx = useContext(HubContext);
  if (!ctx) throw new Error("useHub must be used inside HubProvider");
  return ctx;
}
