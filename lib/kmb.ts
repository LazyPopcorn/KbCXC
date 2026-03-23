import type { EtaEntry } from "@/types";

export async function fetchKmbEtas(route: "S64"): Promise<EtaEntry[]> {
  const res = await fetch(`/api/kmb-eta?route=${route}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`KMB ETA fetch failed: HTTP ${res.status}`);
  const json = await res.json();
  const now = Date.now();
  return (json.data ?? []).filter(
    (e: EtaEntry) => e.eta && new Date(e.eta).getTime() > now
  );
}
