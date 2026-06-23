import type { HealthRecord } from "../types/healthRecord";
import type { Plant } from "../types/plant";
import type { WateringRecord } from "../types/wateringRecord";
import { calculateSuggestedFrequency } from "./frequencyAdvisor";
import { getPlantStatus } from "./plantStatus";

export interface PlantReviewItem {
  plant: Plant;
  score: number;
  reasons: string[];
}

export function getPlantsToReview(
  plants: Plant[],
  wateringRecords: WateringRecord[],
  healthRecords: HealthRecord[]
): PlantReviewItem[] {
  return plants
    .map((plant) => {
      const reasons: string[] = [];
      let score = 0;

      const status = getPlantStatus(plant);
      const advisor = calculateSuggestedFrequency(plant, wateringRecords);

      const latestHealth = healthRecords
        .filter((record) => record.plantId === plant.id)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        )[0];

      if (status === "overdue") {
        score += 40;
        reasons.push("Riego pendiente");
      }

      if (status === "warning") {
        score += 20;
        reasons.push("Próxima a regarse");
      }

      if (latestHealth?.status === "bad") {
        score += 35;
        reasons.push("Último estado: mala");
      }

      if (latestHealth?.status === "regular") {
        score += 20;
        reasons.push("Último estado: regular");
      }

      if (advisor.shouldSuggestUpdate) {
        score += 15;
        reasons.push("Frecuencia desactualizada");
      }

      if (plant.priority === "alta") {
        score += 10;
      }

      if (plant.plantingType === "maceta" && plant.light === "sol") {
        score += 8;
        reasons.push("Maceta con sol directo");
      }

      return {
        plant,
        score,
        reasons,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}