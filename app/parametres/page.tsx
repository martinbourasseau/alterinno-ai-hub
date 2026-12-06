"use client";

import { useState } from "react";
import { Card, PageHeader, cn } from "@/components/ui";
import { CURRENT_USER } from "@/lib/data";
import { useHub } from "@/lib/store";

function Toggle({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <div className="flex items-center justify-between gap-6 border-b border-line py-4 last:border-0">
      <div>
        <p className="text-[13.5px] font-semibold text-ink">{label}</p>
        <p className="text-[12.5px] text-muted">{hint}</p>
      </div>
      <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cn("relative h-6 w-11 shrink-0 rounded-full transition-colors", on ? "bg-teal" : "bg-[#D9DCDA]")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform", on ? "translate-x-[22px]" : "translate-x-0.5")} />
      </button>
    </div>
  );
}

export default function ParametresPage() {
  const { toast } = useHub();
  const [s, setS] = useState({ notif: true, digest: false, sounds: false, routes: true });
  const set = (k: keyof typeof s) => (v: boolean) => {
    setS((x) => ({ ...x, [k]: v }));
    toast({ title: "Préférence enregistrée", body: "Réglage conservé pour cette session de démonstration." });
  };
  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="Paramètres" title="Préférences de l'espace" subtitle="Réglages locaux de la démonstration. Les comptes et connexions seront disponibles dans une prochaine version." />
      <Card className="mb-5 p-5">
        <p className="mb-4 font-display text-[13px] font-semibold uppercase tracking-[0.12em] text-muted">Profil</p>
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-ink font-display text-[20px] font-semibold text-white">{CURRENT_USER.initials}</div>
          <div>
            <p className="text-[15px] font-semibold">{CURRENT_USER.firstName}</p>
            <p className="text-[13px] text-muted">{CURRENT_USER.role}</p>
          </div>
          <span className="ml-auto rounded-full border border-line bg-paper px-2.5 py-1 text-[11px] font-semibold text-muted">Profil de démonstration</span>
        </div>
      </Card>
      <Card className="px-5 py-1">
        <Toggle on={s.notif} onChange={set("notif")} label="Notifications des agents" hint="Être averti lorsqu'un agent termine une mission." />
        <Toggle on={s.digest} onChange={set("digest")} label="Synthèse quotidienne" hint="Recevoir un résumé de l'activité chaque matin (simulation)." />
        <Toggle on={s.routes} onChange={set("routes")} label="Afficher les trajectoires" hint="Montrer les déplacements des agents dans l'espace." />
        <Toggle on={s.sounds} onChange={set("sounds")} label="Sons d'interface" hint="Signaux sonores discrets lors des événements." />
      </Card>
      <p className="mt-4 text-[12.5px] text-muted">Les animations respectent automatiquement le réglage « réduire les animations » de votre système.</p>
    </div>
  );
}
