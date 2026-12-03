"use client";

import { AdminView } from "./admin-view";
import { useDemoMode } from "@/components/site/site-shell";

export function AdminClient() {
  const { dataKey } = useDemoMode();
  return <AdminView dataKey={dataKey} />;
}
