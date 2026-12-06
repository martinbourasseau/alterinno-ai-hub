"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Download, Eye, LayoutGrid, List, Loader2, UploadCloud } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useRef, useState } from "react";
import { AgentAvatar } from "@/components/agents/AgentFigure";
import { Button, Card, Chip, EmptyState, Modal, PageHeader, SearchInput, cn, formatDate } from "@/components/ui";
import { DOC_CATEGORIES, DOC_STATUS_LABEL, STATS, agentById, type DocCategory, type DocItem, type DocStatus } from "@/lib/data";
import { useHub } from "@/lib/store";

const FORMAT_STYLE: Record<DocItem["format"], string> = {
  PDF: "bg-berry-soft text-berry",
  DOCX: "bg-teal-soft text-teal-ink",
  XLSX: "bg-[#EDEFEE] text-ink",
  PPTX: "bg-sun-soft text-sun-ink",
  TXT: "bg-mist text-muted",
};

function FormatBadge({ f, large }: { f: DocItem["format"]; large?: boolean }) {
  return <span className={cn("grid shrink-0 place-items-center rounded-lg font-display font-bold tracking-wide", FORMAT_STYLE[f], large ? "h-12 w-11 text-[11px]" : "h-9 w-9 text-[9.5px]")}>{f}</span>;
}

function DocStatusPill({ s }: { s: DocStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11.5px] font-semibold",
        s === "analyse" && "bg-teal-soft text-teal-ink",
        s === "en-cours" && "bg-sun-soft text-sun-ink",
        s === "en-file" && "bg-mist text-muted",
      )}
    >
      {s === "en-cours" ? <Loader2 size={11} className="animate-spin" /> : <span className={cn("h-1.5 w-1.5 rounded-full", s === "analyse" ? "bg-teal" : "bg-[#B9BCBF]")} />}
      {DOC_STATUS_LABEL[s]}
    </span>
  );
}

function Preview({ doc, onClose }: { doc: DocItem | null; onClose: () => void }) {
  const { toast } = useHub();
  const a = doc ? agentById(doc.agent) : null;
  return (
    <Modal open={!!doc} onClose={onClose} title={doc ? `${doc.name}.${doc.format.toLowerCase()}` : ""} subtitle={doc ? `${doc.category} · ${doc.size}${doc.pages ? ` · ${doc.pages} pages` : ""}` : ""} width="max-w-2xl">
      {doc && a && (
        <div className="grid gap-5 sm:grid-cols-[220px_1fr]">
          <div className="rounded-xl border border-line bg-paper p-4">
            <div className="aspect-[3/4] rounded-md border border-line bg-white p-4 shadow-card">
              <div className="mb-3 h-2.5 w-2/3 rounded bg-ink/80" />
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="mb-1.5 h-1.5 rounded bg-mist" style={{ width: `${[100, 92, 96, 70, 100, 88, 94, 60, 80][i]}%` }} />
              ))}
              <div className="my-3 h-12 rounded bg-teal-soft" />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="mb-1.5 h-1.5 rounded bg-mist" style={{ width: `${[96, 84, 90, 50][i]}%` }} />
              ))}
            </div>
            <p className="mt-2 text-center text-[11px] text-muted">Aperçu simulé</p>
          </div>
          <div>
            <div className="mb-4 flex items-center gap-2">
              <DocStatusPill s={doc.status} />
              <span className="text-[12px] text-muted">Ajouté le {formatDate(doc.date)}</span>
            </div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Synthèse de l&apos;agent</p>
            <p className="mt-1.5 text-[14px] leading-relaxed text-ink">{doc.summary}</p>
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-line p-3">
              <AgentAvatar id={a.id} size={34} />
              <div>
                <p className="font-display text-[13px] font-semibold">{a.name}</p>
                <p className="text-[12px] text-muted">{a.specialty}</p>
              </div>
            </div>
            <div className="mt-6 flex gap-2.5">
              <Button variant="dark" onClick={() => toast({ title: "Téléchargement simulé", body: `${doc.name}.${doc.format.toLowerCase()} — aucun fichier réel n'est téléchargé.` })}>
                <Download size={15} /> Télécharger
              </Button>
              <Button variant="ghost" onClick={onClose}>
                Fermer
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

function DocumentsInner() {
  const { documents, addDocuments, toast } = useHub();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [cat, setCat] = useState<DocCategory | null>(null);
  const [status, setStatus] = useState<DocStatus | null>(null);
  const [view, setView] = useState<"list" | "grid">("list");
  const [preview, setPreview] = useState<DocItem | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    return documents.filter((d) => (!cat || d.category === cat) && (!status || d.status === status) && (!s || (d.name + d.summary).toLowerCase().includes(s)));
  }, [documents, q, cat, status]);

  const onFiles = (files: FileList | null) => {
    if (!files?.length) return;
    const arr = Array.from(files).map((f) => ({ name: f.name, size: f.size }));
    addDocuments(arr);
    toast({ title: `${arr.length} document${arr.length > 1 ? "s" : ""} ajouté${arr.length > 1 ? "s" : ""}`, body: "Ajout local : le fichier reste sur votre poste. Analyse simulée par MEMO.", tone: "success" });
  };

  const live = documents.find((d) => d.id === preview?.id) ?? preview;

  return (
    <div>
      <PageHeader
        eyebrow="Documents"
        title="Bibliothèque documentaire"
        subtitle={`${STATS.documents} documents analysés au total · ${documents.length} documents récents affichés.`}
        action={
          <Button variant="primary" onClick={() => input.current?.click()}>
            <UploadCloud size={16} /> Ajouter des documents
          </Button>
        }
      />
      <input ref={input} type="file" multiple className="hidden" onChange={(e) => { onFiles(e.target.files); e.target.value = ""; }} />

      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); onFiles(e.dataTransfer.files); }}
        onClick={() => input.current?.click()}
        className={cn("mb-6 flex cursor-pointer items-center gap-4 rounded-xl2 border border-dashed px-5 py-4 transition", drag ? "border-teal bg-teal-soft" : "border-[#d9dbd9] bg-paper hover:border-teal/60")}
      >
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-white text-teal-ink ring-1 ring-line">
          <UploadCloud size={18} />
        </div>
        <div>
          <p className="text-[13.5px] font-semibold text-ink">Glissez vos fichiers ici ou cliquez pour parcourir</p>
          <p className="text-[12px] text-muted">Démonstration : les fichiers restent sur votre appareil, aucune donnée n&apos;est envoyée.</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        <aside className="space-y-5">
          <Card className="p-2">
            <p className="px-3 pb-1 pt-2 font-display text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">Catégories</p>
            {[null, ...DOC_CATEGORIES].map((c) => {
              const count = c ? documents.filter((d) => d.category === c).length : documents.length;
              return (
                <button key={c ?? "all"} onClick={() => setCat(c)} className={cn("flex w-full items-center justify-between rounded-lg px-3 py-2 text-[13px] font-semibold transition", cat === c ? "bg-mist text-ink" : "text-muted hover:bg-paper hover:text-ink")}>
                  {c ?? "Tous les documents"}
                  <span className="font-display text-[11.5px] text-muted tabular">{count}</span>
                </button>
              );
            })}
          </Card>
        </aside>

        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center">
            <SearchInput value={q} onChange={setQ} placeholder="Rechercher un document…" className="sm:w-[280px]" />
            <div className="flex gap-2 overflow-x-auto">
              {([null, "analyse", "en-cours", "en-file"] as (DocStatus | null)[]).map((s) => (
                <Chip key={s ?? "all"} active={status === s} onClick={() => setStatus(s)}>
                  {s ? DOC_STATUS_LABEL[s] : "Tous les statuts"}
                </Chip>
              ))}
            </div>
            <div className="flex gap-1 rounded-[10px] bg-mist p-1 sm:ml-auto">
              {(["list", "grid"] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={cn("rounded-[7px] p-1.5 transition", view === v ? "bg-white text-ink shadow-card" : "text-muted")} aria-label={v === "list" ? "Vue liste" : "Vue grille"}>
                  {v === "list" ? <List size={15} /> : <LayoutGrid size={15} />}
                </button>
              ))}
            </div>
          </div>

          {list.length === 0 ? (
            <EmptyState title="Aucun document" body="Aucun document ne correspond à votre recherche dans cette catégorie." />
          ) : view === "list" ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-line text-[11.5px] font-semibold uppercase tracking-[0.08em] text-muted">
                    <th className="px-5 py-3 font-semibold">Document</th>
                    <th className="px-3 py-3 font-semibold">Date</th>
                    <th className="px-3 py-3 font-semibold">Agent</th>
                    <th className="px-3 py-3 font-semibold">Traitement</th>
                    <th className="px-3 py-3" />
                  </tr>
                </thead>
                <tbody>
                  <AnimatePresence initial={false}>
                    {list.map((d) => {
                      const a = agentById(d.agent);
                      return (
                        <motion.tr key={d.id} layout initial={{ opacity: 0, backgroundColor: "#E8F6F6" }} animate={{ opacity: 1, backgroundColor: "rgba(255,255,255,0)" }} className="group border-b border-line text-[13px] last:border-0 hover:bg-paper">
                          <td className="px-5 py-3">
                            <button onClick={() => setPreview(d)} className="flex items-center gap-3 text-left">
                              <FormatBadge f={d.format} />
                              <span>
                                <span className="block font-semibold text-ink group-hover:underline">{d.name}</span>
                                <span className="text-[12px] text-muted">
                                  {d.category} · {d.size}
                                  {d.local && " · ajout local"}
                                </span>
                              </span>
                            </button>
                          </td>
                          <td className="whitespace-nowrap px-3 py-3 text-muted">{formatDate(d.date)}</td>
                          <td className="px-3 py-3">
                            <span className="inline-flex items-center gap-2">
                              <AgentAvatar id={d.agent} size={22} />
                              <span className="font-display text-[12px] font-semibold">{a.name}</span>
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <DocStatusPill s={d.status} />
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex justify-end gap-1 opacity-70 transition group-hover:opacity-100">
                              <button onClick={() => setPreview(d)} className="rounded-lg p-1.5 text-muted hover:bg-mist hover:text-ink" aria-label="Prévisualiser">
                                <Eye size={15} />
                              </button>
                              <button onClick={() => toast({ title: "Téléchargement simulé", body: `${d.name}.${d.format.toLowerCase()}` })} className="rounded-lg p-1.5 text-muted hover:bg-mist hover:text-ink" aria-label="Télécharger">
                                <Download size={15} />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.map((d) => (
                <motion.button layout key={d.id} onClick={() => setPreview(d)} className="flex flex-col rounded-xl border border-line p-4 text-left transition hover:-translate-y-0.5 hover:shadow-float">
                  <div className="flex items-start justify-between">
                    <FormatBadge f={d.format} large />
                    <DocStatusPill s={d.status} />
                  </div>
                  <p className="mt-3 truncate text-[13.5px] font-semibold text-ink">{d.name}</p>
                  <p className="mt-0.5 line-clamp-2 text-[12px] text-muted">{d.summary}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-[11.5px] text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <AgentAvatar id={d.agent} size={18} /> {agentById(d.agent).name}
                    </span>
                    {formatDate(d.date)}
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </Card>
      </div>
      <Preview doc={live} onClose={() => setPreview(null)} />
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <Suspense>
      <DocumentsInner />
    </Suspense>
  );
}
