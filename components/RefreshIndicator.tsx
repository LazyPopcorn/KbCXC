interface Props {
  secondsLeft: number;
  total?: number;
  lastUpdated: Date | null;
}

export default function RefreshIndicator({
  secondsLeft,
  total = 60,
  lastUpdated,
}: Props) {
  const progress = Math.max(0, (secondsLeft / total) * 100);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>
          {lastUpdated
            ? `Updated at ${lastUpdated.toLocaleTimeString("en-HK", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                timeZone: "Asia/Hong_Kong",
              })}`
            : "Loading…"}
        </span>
        <span>Refreshing in {secondsLeft}s</span>
      </div>
      <div className="h-0.5 w-full overflow-hidden rounded-full bg-gray-800">
        <div
          className="h-full bg-sky-500 transition-all duration-1000 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
