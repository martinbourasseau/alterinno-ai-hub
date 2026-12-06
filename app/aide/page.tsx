"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Card, PageHeader } from "@/components/ui";

const FAQ = [
  { q: "Qu'est-ce que l'Alterinno AI Hub ?", a: "C'est l'espace de travail qui réunit vos agents IA personnalisés. Chaque agent est spécialisé (documents, réunions, diagnostic, formation, stratégie, suivi) et intervient sur vos missions." },
  { q: "Les agents sont-ils déjà connectés à une IA ?", a: "Non. Cette version est une démonstration : les agents, les missions et les documents sont fictifs et toutes les interactions sont simulées localement dans votre navigateur." },
  { q: "Comment lancer une démonstration ?", a: "Ouvrez la fiche d'un agent (depuis la Vue d'ensemble, Mes agents ou l'Espace des agents) puis cliquez sur « Lancer une démonstration »." },
  { q: "Mes documents sont-ils envoyés quelque part ?", a: "Non. Les fichiers ajoutés dans la bibliothèque restent sur votre appareil ; seul leur nom apparaît dans la liste, le temps de la démonstration." },
  { q: "Quelle est la suite ?", a: "Une deuxième phase ajoutera le portail client, l'authentification et le branchement des agents sur vos données réelles, avec un hébergement sécurisé." },
];

export default function AidePage() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="max-w-3xl">
      <PageHeader eyebrow="Aide" title="Questions fréquentes" subtitle="Tout ce qu'il faut savoir pour découvrir l'AI Hub." />
      <Card className="divide-y divide-line">
        {FAQ.map((f, i) => (
          <div key={f.q}>
            <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" aria-expanded={open === i}>
              <span className="font-display text-[15px] font-semibold text-ink">{f.q}</span>
              <ChevronDown size={18} className={`shrink-0 text-muted transition-transform ${open === i ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {open === i && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <p className="px-5 pb-5 text-[14px] leading-relaxed text-muted">{f.a}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </Card>
    </div>
  );
}
