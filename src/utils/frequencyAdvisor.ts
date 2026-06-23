import { findPlantCareSuggestion } from "../data/plantCareCatalog";
import type { Plant } from "../types/plant";
import type { WateringRecord } from "../types/wateringRecord";

type LearningLevel = "bajo" | "medio" | "alto" | "experto";

interface FrequencyResult {
  suggestedFrequency: number;
  learningLevel: LearningLevel;
  wateringCount: number;
  catalogName?: string;
  baseFrequency: number;
  contextFrequency: number;
  realAverage?: number;
  shouldSuggestUpdate: boolean;
  difference: number;
}

function clampFrequency(value: number) {
  return Math.max(1, Math.min(30, Math.round(value)));
}

function getSeasonFactor() {
  const month = new Date().getMonth() + 1;

  if (month >= 3 && month <= 9) return 0.9;
  if (month === 12 || month <= 2) return 1.15;

  return 1;
}

function getLearningLevel(count: number): LearningLevel {
  if (count >= 30) return "experto";
  if (count >= 10) return "alto";
  if (count >= 3) return "medio";
  return "bajo";
}

function getHistoryWeight(count: number) {
  if (count >= 30) return 0.9;
  if (count >= 10) return 0.8;
  if (count >= 3) return 0.5;
  return 0;
}

export function calculateSuggestedFrequency(
  plant: Plant,
  wateringRecords: WateringRecord[]
): FrequencyResult {
  const catalog = findPlantCareSuggestion(plant.name);
  const baseFrequency = catalog?.wateringFrequency ?? plant.wateringFrequency;

  let contextFrequency = baseFrequency;

  if (plant.plantingType === "maceta") {
    contextFrequency *= 0.85;
  }

  if (plant.plantingType === "suelo") {
    contextFrequency *= 1.15;
  }

  if (plant.light === "sol") {
    contextFrequency *= 0.85;
  }

  if (plant.light === "sombra") {
    contextFrequency *= 1.1;
  }

  contextFrequency *= getSeasonFactor();
  contextFrequency = clampFrequency(contextFrequency);

  const records = wateringRecords
    .filter((record) => record.plantId === plant.id)
    .sort(
      (a, b) =>
        new Date(a.date).getTime() - new Date(b.date).getTime()
    );

  const wateringCount = records.length;
  const learningLevel = getLearningLevel(wateringCount);

  const intervals: number[] = [];

  for (let i = 1; i < records.length; i++) {
    const previous = new Date(records[i - 1].date);
    const current = new Date(records[i].date);

    const days = Math.round(
      (current.getTime() - previous.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (days > 0 && days <= 60) {
      intervals.push(days);
    }
  }

  let realAverage: number | undefined;

  if (intervals.length > 0) {
    realAverage =
      intervals.reduce((sum, value) => sum + value, 0) / intervals.length;
  }

  const historyWeight = getHistoryWeight(wateringCount);

  const suggestedFrequency = realAverage
    ? clampFrequency(
        realAverage * historyWeight + contextFrequency * (1 - historyWeight)
      )
    : contextFrequency;

  const difference = Math.abs(suggestedFrequency - plant.wateringFrequency);

  return {
    suggestedFrequency,
    learningLevel,
    wateringCount,
    catalogName: catalog?.displayName,
    baseFrequency,
    contextFrequency,
    realAverage: realAverage ? Math.round(realAverage) : undefined,
    shouldSuggestUpdate: difference >= 2,
    difference,
  };
}