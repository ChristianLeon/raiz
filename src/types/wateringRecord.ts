import type { Plant } from "./plant";

export interface WateringRecord {
  id: string;

  plantId: string;

  date: string;

  batchId?: string;

  area?: Plant["area"];

  mode: "individual" | "area";
}