import { useEffect, useState } from "react";
import type { HealthRecord } from "../types/healthRecord";

const STORAGE_KEY = "raiz-health";

function loadRecords(): HealthRecord[] {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) return [];

  try {
    return JSON.parse(saved);
  } catch {
    return [];
  }
}

export function useHealth() {
  const [records, setRecords] = useState<HealthRecord[]>(loadRecords);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  }, [records]);

  const addRecord = (
    plantId: string,
    status: HealthRecord["status"],
    notes?: string
  ) => {
    const newRecord: HealthRecord = {
      id: crypto.randomUUID(),
      plantId,
      status,
      notes,
      createdAt: new Date().toISOString(),
    };

    setRecords((prev) => [...prev, newRecord]);
  };

  return {
    records,
    addRecord,
  };
}