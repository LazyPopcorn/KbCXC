"use client";

import { useEffect, useState, useCallback } from "react";
import type { DepartureRow } from "@/types";
import { fetchBusEtas } from "@/lib/citybus";
import { fetchKmbEtas } from "@/lib/kmb";
import {
  calcA29Rows,
  calcE22Rows,
  calcE22XRows,
  calcMtrS5xRows,
  calcS9Rows,
  calcM1Rows,
} from "@/lib/calculations";
import LiveTable from "@/components/LiveTable";
import RefreshIndicator from "@/components/RefreshIndicator";

const REFRESH_INTERVAL = 20; // seconds

export default function LivePage() {
  const [a29Rows, setA29Rows] = useState<DepartureRow[]>([]);
  const [e22Rows, setE22Rows] = useState<DepartureRow[]>([]);
  const [e22xRows, setE22xRows] = useState<DepartureRow[]>([]);
  const [mtrRows, setMtrRows] = useState<DepartureRow[]>([]);
  const [s9Rows, setS9Rows] = useState<DepartureRow[]>([]);
  const [m1Rows, setM1Rows] = useState<DepartureRow[]>([]);
  const [a29Error, setA29Error] = useState<string | undefined>();
  const [e22Error, setE22Error] = useState<string | undefined>();
  const [e22xError, setE22xError] = useState<string | undefined>();
  const [mtrError, setMtrError] = useState<string | undefined>();
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(REFRESH_INTERVAL);

  const fetchAll = useCallback(async () => {
    const now = new Date();

    const [a29Result, e22Result, e22xResult, s52Result, s64Result] = await Promise.allSettled([
      fetchBusEtas("A29"),
      fetchBusEtas("E22"),
      fetchBusEtas("E22X"),
      fetchBusEtas("S52"),
      fetchKmbEtas("S64"),
    ]);

    if (a29Result.status === "fulfilled") {
      setA29Rows(calcA29Rows(a29Result.value));
      setA29Error(undefined);
    } else {
      setA29Error("Could not load A29 data");
    }

    if (e22Result.status === "fulfilled") {
      setE22Rows(calcE22Rows(e22Result.value));
      setE22Error(undefined);
    } else {
      setE22Error("Could not load E22 data");
    }

    if (e22xResult.status === "fulfilled") {
      setE22xRows(calcE22XRows(e22xResult.value));
      setE22xError(undefined);
    } else {
      setE22xError("Could not load E22X data");
    }

    const s52Etas = s52Result.status === "fulfilled" ? s52Result.value : [];
    const s64Etas = s64Result.status === "fulfilled" ? s64Result.value : [];
    const bothFailed =
      s52Result.status === "rejected" && s64Result.status === "rejected";

    setMtrRows(calcMtrS5xRows(s52Etas, s64Etas, now, 3));
    setMtrError(bothFailed ? "Could not load S52/S64 data (showing estimate)" : undefined);
    setS9Rows(calcS9Rows(now));
    setM1Rows(calcM1Rows(now));

    setLastUpdated(new Date());
    setSecondsLeft(REFRESH_INTERVAL);
  }, []);

  // Initial fetch + automatic refresh
  useEffect(() => {
    const initialFetch = window.setTimeout(fetchAll, 0);
    const interval = setInterval(fetchAll, REFRESH_INTERVAL * 1000);
    return () => {
      clearTimeout(initialFetch);
      clearInterval(interval);
    };
  }, [fetchAll]);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Refresh when tab becomes visible again after being hidden >60s
  useEffect(() => {
    let hiddenAt: number | null = null;
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
      } else if (hiddenAt && Date.now() - hiddenAt > REFRESH_INTERVAL * 1000) {
        fetchAll();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [fetchAll]);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-100">Live Departure Times</h1>
        <p className="mt-1 text-sm text-gray-400">
          Kowloon Bay → CXC
        </p>
      </div>

      <RefreshIndicator
        secondsLeft={secondsLeft}
        total={REFRESH_INTERVAL}
        lastUpdated={lastUpdated}
      />

      <LiveTable
        a29Rows={a29Rows}
        e22Rows={e22Rows}
        e22xRows={e22xRows}
        mtrRows={mtrRows}
        s9Rows={s9Rows}
        m1Rows={m1Rows}
        a29Error={a29Error}
        e22Error={e22Error}
        e22xError={e22xError}
        mtrError={mtrError}
      />
    </div>
  );
}
