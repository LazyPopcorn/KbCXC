import Link from "next/link";
import OptionCard from "@/components/OptionCard";

export default function Home() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">
          Kowloon Bay → CXC
        </h1>
        <p className="mt-1 text-sm text-gray-400">
          Your commute options at a glance
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <OptionCard
          number={1}
          title="A29 Bus + Company Shuttle"
          steps={[
            { label: "Citybus A29 from Kowloon Bay", duration: "45 min" },
            { label: "Transfer at HKIA", duration: "5 min" },
            {
              label: "Company shuttle (every :00/:15/:30/:45)",
              duration: "8 min",
            },
          ]}
          totalMin={58}
          note="Shuttle wait time varies"
        />

        <OptionCard
          number={2}
          title="E22 Bus (Direct)"
          steps={[
            {
              label: "Citybus E22 direct to CXC",
              duration: "65 min",
            },
          ]}
          totalMin={65}
          note="No transfers"
        />

        <OptionCard
          number={3}
          title="MTR + S52/S64"
          steps={[
            { label: "MTR from Kowloon Bay (every 5 min)", duration: "55 min" },
            { label: "Transfer", duration: "5 min" },
            { label: "S52 or S64 bus", duration: "10 min" },
          ]}
          totalMin={70}
          note="Live S52/S64 ETAs at Tung Chung"
        />

        <OptionCard
          number={4}
          title="S9 Shuttle (Direct)"
          steps={[
            { label: "Company shuttle S9 direct to CXC", duration: "50 min" },
          ]}
          totalMin={50}
          note="3 buses/day · 05:45 daily, 07:15 & 07:35 weekdays"
        />

        <OptionCard
          number={5}
          title="E22X Bus (Direct)"
          steps={[
            {
              label: "Citybus E22X direct to CXC",
              duration: "40 min",
            },
          ]}
          totalMin={40}
          note="Faster E22 variant"
        />

        <OptionCard
          number={6}
          title="M1 Shuttle (Direct)"
          steps={[
            { label: "Company shuttle M1 direct to CXC", duration: "65 min" },
          ]}
          totalMin={65}
          note="3 buses/day · 03:29, 04:19, 04:49 daily"
        />
      </div>

      <Link
        href="/live"
        className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 py-3 text-sm font-semibold text-white hover:bg-sky-400 transition-colors"
      >
        View Live Departure Times →
      </Link>
    </div>
  );
}
