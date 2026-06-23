export interface Plant {
  id: string;

  name: string;

  image?: string;

  area: "jardin" | "exterior" | "interior";

  plantingType?: "maceta" | "suelo";

  light?: "sol" | "media_luz" | "sombra";

  wateringFrequency: number;

  priority: "alta" | "media" | "baja";

  lastWatering?: string;

  notes?: string;

  createdAt: string;

  suggestedFrequency?: number;

  learningLevel?: "bajo" | "medio" | "alto" | "experto";
}