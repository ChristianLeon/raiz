import { useEffect, useState } from "react";
import type { Plant } from "../types/plant";
import type { WateringRecord } from "../types/wateringRecord";

const STORAGE_KEY = "raiz-watering";

function loadRecords(): WateringRecord[] {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) return [];

  try {
    const parsed = JSON.parse(saved) as WateringRecord[];

    return parsed.map((record) => ({
      ...record,
      mode: record.mode ?? "individual",
    }));
  } catch {
    return [];
  }
}

export function useWatering() {
  const [records, setRecords] = useState<WateringRecord[]>(loadRecords);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const addRecord = (
    plantId: string,
    options?: {
      batchId?: string;
      area?: Plant["area"];
      mode?: "individual" | "area";
      date?: string;
    }
  ) => {
    const record: WateringRecord = {
      id: crypto.randomUUID(),
      plantId,
      date: options?.date ?? new Date().toISOString(),
      batchId: options?.batchId,
      area: options?.area,
      mode: options?.mode ?? "individual",
    };

    setRecords((prev) => [...prev, record]);
  };

  return {
    records,
    addRecord,
  };
}