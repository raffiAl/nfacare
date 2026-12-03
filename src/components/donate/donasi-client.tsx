"use client";

import { DonationFlow } from "./donation-flow";
import { useTrackDialog } from "@/components/site/site-shell";

export function DonasiClient() {
  const requestTrack = useTrackDialog();

  return <DonationFlow onTrack={(p) => requestTrack(p)} />;
}
