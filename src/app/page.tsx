"use client";

import { useRouter } from "next/navigation";
import { HomeView } from "@/components/home/home-view";
import { useDemoMode, useTrackDialog } from "@/components/site/site-shell";

export default function HomePage() {
  const router = useRouter();
  const requestTrack = useTrackDialog();
  const { dataKey } = useDemoMode();

  return (
    <HomeView
      onDonate={() => router.push("/donasi")}
      onTrack={() => requestTrack()}
      dataKey={dataKey}
    />
  );
}
