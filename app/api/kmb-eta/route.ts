import { NextRequest } from "next/server";

// S64 at Tung Chung Station Bus Terminus (TC972)
const KMB_STOPS: Record<string, { stopId: string; serviceType: string }> = {
  S64: { stopId: "86FD7EFBB651F5CE", serviceType: "1" },
};

export async function GET(request: NextRequest) {
  const route = request.nextUrl.searchParams.get("route");

  if (!route || !(route in KMB_STOPS)) {
    return Response.json({ error: "Invalid route" }, { status: 400 });
  }

  const { stopId, serviceType } = KMB_STOPS[route];
  const upstream = `https://data.etabus.gov.hk/v1/transport/kmb/eta/${stopId}/${route}/${serviceType}`;

  try {
    const res = await fetch(upstream, {
      next: { revalidate: 55 },
      headers: { Accept: "application/json" },
    });

    if (!res.ok) {
      return Response.json(
        { error: `Upstream error: ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    return Response.json(data);
  } catch {
    return Response.json({ error: "Failed to reach KMB API" }, { status: 502 });
  }
}
