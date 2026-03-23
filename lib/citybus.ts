import type { EtaEntry } from "@/types";

export async function fetchBusEtas(route: "A29" | "E22" | "E22X" | "S52"): Promise<EtaEntry[]> {
  const res = await fetch(`/api/eta?route=${route}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`ETA fetch failed: HTTP ${res.status}`);
  const json = await res.json();
  const now = Date.now();
  // Filter out null ETAs and ones that have already passed
  return (json.data ?? []).filter(
    (e: EtaEntry) => e.eta && new Date(e.eta).getTime() > now
  );
}
