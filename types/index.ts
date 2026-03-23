export interface EtaEntry {
  eta: string; // ISO 8601 e.g. "2026-03-24T07:32:00+08:00"
  rmk_en: string; // Remarks e.g. "" or "Scheduled"
  eta_seq: number; // 1, 2, 3 (first, second, third next bus)
}

export interface DepartureRow {
  option: "A29" | "E22" | "E22X" | "MTR" | "S9" | "M1";
  optionLabel: string;
  departure: Date;
  arrival: Date;
  durationMin: number;
  note?: string; // e.g. "via :30 shuttle"
}

export interface BusData {
  a29: EtaEntry[];
  e22: EtaEntry[];
}
