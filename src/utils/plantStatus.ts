import type { Plant } from "../types/plant";

export type PlantStatus = "healthy" | "warning" | "overdue";

export function getPlantStatus(plant: Plant): PlantStatus {
  if (!plant.lastWatering) {
    return "overdue";
  }

  const last = new Date(plant.lastWatering);
  const today = new Date();

  const diffDays = Math.floor(
    (today.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays >= plant.wateringFrequency) {
    return "overdue";
  }

  if (diffDays >= plant.wateringFrequency - 1) {
    return "warning";
  }

  return "healthy";
}