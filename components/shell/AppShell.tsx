"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { AgentDrawer } from "@/components/agents/AgentDrawer";
import { Toaster } from "@/components/ui";
import { HubProvider } from "@/lib/store";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

function Splash() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem("alterinno-splash")) return;
      sessionStorage.setItem("alterinno-splash", "1");
    } catch {}
    setShow(true);
    const t = window.setTimeout(() => setShow(false), 1500);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-white" exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex flex-col items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img src="/brand/alterinno-logo.png" alt="Alterinno" className="w-[220px]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} />
            <p className="mt-5 font-display text-[11px] font-semibold tracking-[0.3em] text-muted">AI HUB</p>
            <div className="mt-4 h-[2px] w-40 overflow-hidden rounded-full bg-mist">
              <motion.div className="h-full bg-teal" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.2, ease: [0.65, 0, 0.35, 1] }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <MotionConfig reducedMotion="user">
    <HubProvider>
      <Splash />
      <Sidebar />
      <div className="min-h-screen md:pl-[72px] xl:pl-[248px]">
        <Header />
        <motion.main key={pathname} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className="mx-auto w-full max-w-[1480px] px-4 pb-16 pt-7 sm:px-6 lg:px-8 lg:pt-9">
          {children}
        </motion.main>
      </div>
      <AgentDrawer />
      <Toaster />
    </HubProvider>
    </MotionConfig>
  );
}
