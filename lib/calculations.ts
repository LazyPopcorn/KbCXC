import type { DepartureRow, EtaEntry } from "@/types";

// ─── Option 1: A29 Bus + Company Shuttle ────────────────────────────────────

/**
 * Company shuttle departs at :00, :15, :30, :45 each hour.
 * Given a "ready" time (after A29 ride + transfer), find the next shuttle.
 * Arriving exactly at a slot second=0 means you catch that shuttle.
 */
function nextShuttleDeparture(readyAt: Date): Date {
  const slots = [0, 15, 30, 45];
  const minutes = readyAt.getMinutes();
  const seconds = readyAt.getSeconds();

  for (const slot of slots) {
    if (minutes < slot || (minutes === slot && seconds === 0)) {
      const next = new Date(readyAt);
      next.setMinutes(slot, 0, 0);
      return next;
    }
  }

  // Missed all slots this hour — wrap to :00 of next hour
  const next = new Date(readyAt);
  next.setHours(next.getHours() + 1, 0, 0, 0);
  return next;
}

export function calcA29Rows(etas: EtaEntry[]): DepartureRow[] {
  return etas.slice(0, 3).map((eta) => {
    const departure = new Date(eta.eta);
    const arrivalAtTerminal = new Date(departure.getTime() + 45 * 60_000);
    const readyForShuttle = new Date(arrivalAtTerminal.getTime() + 5 * 60_000);
    const shuttleDeparts = nextShuttleDeparture(readyForShuttle);
    const arrival = new Date(shuttleDeparts.getTime() + 8 * 60_000);

    const slot = shuttleDeparts.toLocaleTimeString("en-HK", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Hong_Kong",
    });
    const durationMin = Math.round(
      (arrival.getTime() - departure.getTime()) / 60_000
    );

    return {
      option: "A29",
      optionLabel: "A29 + Shuttle",
      departure,
      arrival,
      durationMin,
      note: `via shuttle at ${slot}`,
    };
  });
}

// ─── Option 2: E22 Bus (Direct) ─────────────────────────────────────────────

export function calcE22Rows(etas: EtaEntry[]): DepartureRow[] {
  return etas.slice(0, 3).map((eta) => {
    const departure = new Date(eta.eta);
    const arrival = new Date(departure.getTime() + 65 * 60_000);
    return {
      option: "E22",
      optionLabel: "E22 Direct",
      departure,
      arrival,
      durationMin: 65,
    };
  });
}

// ─── Option 5: E22X Bus (Direct) ────────────────────────────────────────────

export function calcE22XRows(etas: EtaEntry[]): DepartureRow[] {
  return etas.slice(0, 3).map((eta) => {
    const departure = new Date(eta.eta);
    const arrival = new Date(departure.getTime() + 40 * 60_000);
    return {
      option: "E22X",
      optionLabel: "E22X Direct",
      departure,
      arrival,
      durationMin: 40,
    };
  });
}

// ─── Option 3: MTR + S52/S64 ────────────────────────────────────────────────

const MTR_TO_BUS_MIN = 60; // 55 min MTR + 5 min transfer
const BUS_TO_CPC_MIN = 10;
const FIVE_MIN = 5 * 60_000;

/**
 * Fallback: MTR departs every 5 minutes, total journey 70 min.
 * Used when no live S52/S64 ETAs are available.
 * Adds a 1-minute boarding buffer.
 */
export function calcMtrRows(now: Date, count = 3): DepartureRow[] {
  const earliest = now.getTime() + 60_000;
  const nextDepartureMs = Math.ceil(earliest / FIVE_MIN) * FIVE_MIN;

  return Array.from({ length: count }, (_, i) => {
    const departure = new Date(nextDepartureMs + i * FIVE_MIN);
    const arrival = new Date(departure.getTime() + 70 * 60_000);
    return {
      option: "MTR",
      optionLabel: "MTR + S52/S64",
      departure,
      arrival,
      durationMin: 70,
    };
  });
}

/**
 * Live calculation: work backward from each S52/S64 bus ETA at Tung Chung.
 *
 * For each bus departing Tung Chung at time B:
 *   - Latest MTR departure from KB = floor((B - 60min) / 5min) * 5min
 *   - Arrival at CPC = B + 10 min
 *
 * Falls back to calcMtrRows if both ETA arrays are empty.
 */
export function calcMtrS5xRows(
  s52Etas: EtaEntry[],
  s64Etas: EtaEntry[],
  now: Date,
  count = 3
): DepartureRow[] {
  // Tag each ETA with its route label
  const tagged = [
    ...s52Etas.map((e) => ({ eta: e, route: "S52" as const })),
    ...s64Etas.map((e) => ({ eta: e, route: "S64" as const })),
  ];

  if (tagged.length === 0) {
    return calcMtrRows(now, count);
  }

  // Sort by bus ETA ascending
  tagged.sort((a, b) => new Date(a.eta.eta).getTime() - new Date(b.eta.eta).getTime());

  const rows: DepartureRow[] = [];
  const nowMs = now.getTime();

  for (const { eta, route } of tagged) {
    if (rows.length >= count) break;

    const busEtaMs = new Date(eta.eta).getTime();
    // Latest MTR departure from KB to catch this bus
    const latestMtrMs = Math.floor(
      (busEtaMs - MTR_TO_BUS_MIN * 60_000) / FIVE_MIN
    ) * FIVE_MIN;

    // Skip if you'd need to have left already (with 1-min boarding buffer)
    if (latestMtrMs < nowMs + 60_000) continue;

    const departure = new Date(latestMtrMs);
    const arrival = new Date(busEtaMs + BUS_TO_CPC_MIN * 60_000);
    const durationMin = Math.round((arrival.getTime() - departure.getTime()) / 60_000);

    rows.push({
      option: "MTR",
      optionLabel: "MTR + S52/S64",
      departure,
      arrival,
      durationMin,
      note: `via ${route}`,
    });
  }

  // If all ETAs are too soon, fall back to calculated
  return rows.length > 0 ? rows : calcMtrRows(now, count);
}

// ─── Option 6: M1 Company Shuttle (fixed schedule) ───────────────────────────

const M1_SCHEDULE = [
  { hhmm: "03:29", note: "Daily" },
  { hhmm: "04:19", note: "Daily" },
  { hhmm: "04:49", note: "Daily" },
] as const;

export function calcM1Rows(now: Date): DepartureRow[] {
  const hkParts = new Intl.DateTimeFormat("en-HK", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const get = (type: string) => hkParts.find((p) => p.type === type)?.value ?? "";
  const year  = get("year");
  const month = get("month");
  const day   = get("day");

  const rows: DepartureRow[] = [];

  for (const trip of M1_SCHEDULE) {
    const departure = new Date(
      `${year}-${month}-${day}T${trip.hhmm}:00+08:00`
    );
    if (departure.getTime() <= now.getTime()) continue;

    const arrival = new Date(departure.getTime() + 65 * 60_000);
    rows.push({
      option: "M1",
      optionLabel: "M1 Shuttle",
      departure,
      arrival,
      durationMin: 65,
      note: trip.note,
    });
  }

  return rows;
}

// ─── Option 4: S9 Company Shuttle (fixed schedule) ───────────────────────────

const S9_SCHEDULE = [
  { hhmm: "05:45", weekdayOnly: false, note: "Daily" },
  { hhmm: "07:15", weekdayOnly: true,  note: "Weekdays" },
  { hhmm: "07:35", weekdayOnly: true,  note: "Weekdays" },
] as const;

/**
 * Returns upcoming S9 shuttle departures for today in HK timezone.
 * Weekday-only trips are skipped on Saturday and Sunday.
 */
export function calcS9Rows(now: Date): DepartureRow[] {
  // Resolve today's date in HK timezone
  const hkParts = new Intl.DateTimeFormat("en-HK", {
    timeZone: "Asia/Hong_Kong",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(now);

  const get = (type: string) => hkParts.find((p) => p.type === type)?.value ?? "";
  const year  = get("year");
  const month = get("month");
  const day   = get("day");
  const weekday = get("weekday"); // "Mon", "Tue", … "Sat", "Sun"
  const isWeekend = weekday === "Sat" || weekday === "Sun";

  const rows: DepartureRow[] = [];

  for (const trip of S9_SCHEDULE) {
    if (trip.weekdayOnly && isWeekend) continue;

    const departure = new Date(
      `${year}-${month}-${day}T${trip.hhmm}:00+08:00`
    );
    if (departure.getTime() <= now.getTime()) continue; // already departed

    const arrival = new Date(departure.getTime() + 50 * 60_000);
    rows.push({
      option: "S9",
      optionLabel: "S9 Shuttle",
      departure,
      arrival,
      durationMin: 50,
      note: trip.note,
    });
  }

  return rows;
}
