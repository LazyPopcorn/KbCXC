import type { DepartureRow } from "@/types";
import DepartureRowItem from "./DepartureRow";
import { formatHKTime, isStale } from "@/lib/utils";

interface GroupProps {
  title: string;
  subtitle: string;
  rows: DepartureRow[];
  error?: string;
}

function OptionGroup({ title, subtitle, rows, error }: GroupProps) {
  const activeRows = rows.filter((r) => !isStale(r.departure));

  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-800">
        <p className="text-sm font-semibold text-gray-100">{title}</p>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>

      {error ? (
        <p className="px-4 py-3 text-sm text-red-400">{error}</p>
      ) : activeRows.length === 0 ? (
        <p className="px-4 py-3 text-sm text-gray-500">
          No upcoming departures
        </p>
      ) : (
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="py-2 px-3 text-left text-xs font-medium text-gray-500">
                Departs KB
              </th>
              <th className="py-2 px-3 text-left text-xs font-medium text-gray-500">
                Arrives CXC
              </th>
              <th className="py-2 px-3 text-left text-xs font-medium text-gray-500">
                Duration
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <DepartureRowItem key={i} row={row} isFirst={i === 0} />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

interface BestOptionBannerProps {
  row: DepartureRow;
}

function BestOptionBanner({ row }: BestOptionBannerProps) {
  return (
    <div className="rounded-xl border border-sky-500/30 bg-sky-950/30 px-4 py-3 flex items-center justify-between">
      <div>
        <p className="text-xs font-medium text-sky-400 uppercase tracking-wide">
          Best Option
        </p>
        <p className="text-base font-semibold text-gray-100 mt-0.5">
          {row.optionLabel}
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs text-gray-500">Arrives CXC</p>
        <p className="text-xl font-bold text-sky-400 tabular-nums">
          {formatHKTime(row.arrival)}
        </p>
      </div>
    </div>
  );
}

interface LiveTableProps {
  a29Rows: DepartureRow[];
  e22Rows: DepartureRow[];
  e22xRows: DepartureRow[];
  mtrRows: DepartureRow[];
  s9Rows: DepartureRow[];
  m1Rows: DepartureRow[];
  a29Error?: string;
  e22Error?: string;
  e22xError?: string;
  mtrError?: string;
}

export default function LiveTable({
  a29Rows,
  e22Rows,
  e22xRows,
  mtrRows,
  s9Rows,
  m1Rows,
  a29Error,
  e22Error,
  e22xError,
  mtrError,
}: LiveTableProps) {
  // Find the best (earliest arrival) across all active rows
  const allActive = [...a29Rows, ...e22Rows, ...e22xRows, ...mtrRows, ...s9Rows, ...m1Rows].filter(
    (r) => !isStale(r.departure)
  );
  allActive.sort((a, b) => a.arrival.getTime() - b.arrival.getTime());
  const best = allActive[0];

  return (
    <div className="flex flex-col gap-4">
      {best && <BestOptionBanner row={best} />}

      <OptionGroup
        title="Option 1: A29 Bus + Company Shuttle"
        subtitle="Kowloon Bay → HK Airport (45 min) → shuttle every 15 min → CXC (8 min)"
        rows={a29Rows}
        error={a29Error}
      />

      <OptionGroup
        title="Option 2: E22 Bus (Direct)"
        subtitle="Kowloon Bay → CXC, 65 min non-stop"
        rows={e22Rows}
        error={e22Error}
      />

      <OptionGroup
        title="Option 3: MTR + S52/S64"
        subtitle="MTR every 5 min (55 min) → transfer (5 min) → S52/S64 live ETAs (10 min)"
        rows={mtrRows}
        error={mtrError}
      />

      <OptionGroup
        title="Option 4: S9 Shuttle (Direct)"
        subtitle="Company shuttle direct to CXC — 3 buses/day, 50 min"
        rows={s9Rows}
      />

      <OptionGroup
        title="Option 5: E22X Bus (Direct)"
        subtitle="Kowloon Bay → CXC, 40 min non-stop"
        rows={e22xRows}
        error={e22xError}
      />

      <OptionGroup
        title="Option 6: M1 Shuttle (Direct)"
        subtitle="Company shuttle direct to CXC — 3 buses/day, 65 min"
        rows={m1Rows}
      />
    </div>
  );
}
