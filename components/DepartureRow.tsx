import type { DepartureRow } from "@/types";
import { formatHKTime, isUrgent, isStale } from "@/lib/utils";

interface Props {
  row: DepartureRow;
  isFirst?: boolean; // highlight the very first (fastest) row in a group
}

export default function DepartureRowItem({ row, isFirst }: Props) {
  const stale = isStale(row.departure);
  const urgent = !stale && isUrgent(row.departure);

  const departureClass = stale
    ? "text-gray-600 line-through"
    : urgent
    ? "text-amber-400 font-semibold"
    : "text-gray-100 font-semibold";

  const arrivalClass = stale ? "text-gray-600" : "text-sky-400 font-semibold";

  return (
    <tr
      className={`border-b border-gray-800 last:border-0 transition-opacity ${
        stale ? "opacity-40" : ""
      } ${isFirst ? "bg-sky-950/20" : ""}`}
    >
      <td className={`py-2.5 px-3 tabular-nums text-sm ${departureClass}`}>
        {formatHKTime(row.departure)}
        {urgent && (
          <span className="ml-1.5 text-xs font-normal text-amber-500">
            now
          </span>
        )}
      </td>
      <td className={`py-2.5 px-3 tabular-nums text-sm ${arrivalClass}`}>
        {formatHKTime(row.arrival)}
      </td>
      <td className="py-2.5 px-3 text-xs text-gray-500">
        {row.durationMin} min{row.note ? ` · ${row.note}` : ""}
      </td>
    </tr>
  );
}
