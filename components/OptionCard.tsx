interface Step {
  label: string;
  duration: string;
}

interface OptionCardProps {
  number: number;
  title: string;
  steps: Step[];
  totalMin: number;
  note?: string;
}

export default function OptionCard({
  number,
  title,
  steps,
  totalMin,
  note,
}: OptionCardProps) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-5 flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-500/20 text-sm font-bold text-sky-400">
          {number}
        </span>
        <h2 className="text-lg font-semibold text-gray-100">{title}</h2>
      </div>

      <ol className="space-y-1.5 pl-11">
        {steps.map((step, i) => (
          <li key={i} className="flex items-center justify-between text-sm">
            <span className="text-gray-300">{step.label}</span>
            <span className="ml-4 shrink-0 rounded-md bg-gray-800 px-2 py-0.5 text-xs text-gray-400">
              {step.duration}
            </span>
          </li>
        ))}
      </ol>

      <div className="pl-11 flex items-center gap-2 pt-1 border-t border-gray-800">
        <span className="text-sm text-gray-400">Total</span>
        <span className="text-sm font-semibold text-sky-400">
          ~{totalMin} min
        </span>
        {note && (
          <span className="ml-auto text-xs text-gray-500 italic">{note}</span>
        )}
      </div>
    </div>
  );
}
