/** Format a Date as HH:MM in Hong Kong time, regardless of device timezone. */
export function formatHKTime(date: Date): string {
  return date.toLocaleTimeString("en-HK", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Hong_Kong",
  });
}

/** Return minutes difference between two dates (b - a), rounded. */
export function minutesDiff(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 60_000);
}

/** True if the departure is within `thresholdMin` minutes from now. */
export function isUrgent(departure: Date, thresholdMin = 5): boolean {
  const diff = minutesDiff(new Date(), departure);
  return diff >= 0 && diff <= thresholdMin;
}

/** True if the departure time has already passed. */
export function isStale(departure: Date): boolean {
  return departure.getTime() < Date.now();
}
