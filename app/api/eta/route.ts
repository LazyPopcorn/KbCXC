import { NextRequest } from "next/server";

const STOP_BY_ROUTE: Record<string, string> = {
  A29: "001500", // Kowloon Bay
  E22: "001500",  // Kowloon Bay
  E22X: "001500", // Kowloon Bay
  S52: "001860", // Tung Chung Station
};

export async function GET(request: NextRequest) {
  const route = request.nextUrl.searchParams.get("route");

  if (!route || !(route in STOP_BY_ROUTE)) {
    return Response.json({ error: "Invalid route" }, { status: 400 });
  }

  const stopId = STOP_BY_ROUTE[route];
  const upstream = `https://rt.data.gov.hk/v2/transport/citybus/eta/CTB/${stopId}/${route}`;

  try {
    const res = await fetch(upstream, {
      next: { revalidate: 55 }, // cache for 55s; API updates every ~60s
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
    return Response.json({ error: "Failed to reach CityBus API" }, { status: 502 });
  }
}
