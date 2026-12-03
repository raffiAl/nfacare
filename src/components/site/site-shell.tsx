"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { TrackDialog } from "@/components/track/track-dialog";
import { isDemoMode, setDemoMode } from "@/lib/data";

// ---------------------------------------------------------------------------
// Context global: buka dialog lacak (bisa dengan prefill) & status mode demo
// ---------------------------------------------------------------------------
const TrackRequestContext = createContext<
  (prefill?: { amount: number; code: number }) => void
>(() => {});

export function useTrackDialog() {
  return useContext(TrackRequestContext);
}

interface DemoContextValue {
  demo: boolean;
  dataKey: string;
  toggle: () => void;
}

const DemoContext = createContext<DemoContextValue>({
  demo: false,
  dataKey: "d0",
  toggle: () => {},
});

export function useDemoMode() {
  return useContext(DemoContext);
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [trackOpen, setTrackOpen] = useState(false);
  const [trackPrefill, setTrackPrefill] = useState<{
    amount: number;
    code: number;
  } | null>(null);
  const [demoActive, setDemoActive] = useState<boolean>(() => isDemoMode());
  const [dataKey, setDataKey] = useState<string>("d0");

  const requestTrack = useCallback(
    (prefill?: { amount: number; code: number }) => {
      setTrackPrefill(prefill ?? null);
      setTrackOpen(true);
    },
    [],
  );

  const toggleDemo = useCallback(() => {
    setDemoMode(!demoActive);
    setDemoActive(!demoActive);
    setDataKey(`d${Date.now()}`);
  }, [demoActive]);

  const demoValue = useMemo<DemoContextValue>(
    () => ({ demo: demoActive, dataKey, toggle: toggleDemo }),
    [demoActive, dataKey, toggleDemo],
  );

  const navigateHome = useCallback(() => router.push("/"), [router]);
  const navigateDonate = useCallback(() => router.push("/donasi"), [router]);

  const handleAnchor = useCallback(
    (id: string) => {
      const scroll = () =>
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      if (window.location.pathname !== "/") {
        router.push("/");
        setTimeout(scroll, 300);
      } else {
        scroll();
      }
    },
    [router],
  );

  return (
    <TrackRequestContext.Provider value={requestTrack}>
      <DemoContext.Provider value={demoValue}>
        <div className="flex min-h-screen flex-col">
          <SiteHeader
            onRequestTrack={() => requestTrack()}
            demoActive={demoActive}
            onToggleDemo={toggleDemo}
          />
          <main className="flex-1">{children}</main>
          <SiteFooter
            onNavigateHome={navigateHome}
            onNavigateDonate={navigateDonate}
            onAnchor={handleAnchor}
          />
          <TrackDialog
            open={trackOpen}
            onOpenChange={setTrackOpen}
            prefill={trackPrefill}
          />
        </div>
      </DemoContext.Provider>
    </TrackRequestContext.Provider>
  );
}
