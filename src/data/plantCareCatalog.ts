import type { Plant } from "../types/plant";

export interface PlantCareSuggestion {
  keyword: string;
  displayName: string;
  wateringFrequency: number;
  priority: Plant["priority"];
  notes?: string;
}

export const plantCareCatalog: PlantCareSuggestion[] = [
  { keyword: "romero", displayName: "Romero", wateringFrequency: 5, priority: "media" },
  { keyword: "bugambilia", displayName: "Bugambilia", wateringFrequency: 6, priority: "media" },
  { keyword: "croton", displayName: "Croton", wateringFrequency: 5, priority: "alta" },
  { keyword: "dracena", displayName: "Drácena", wateringFrequency: 7, priority: "media" },
  { keyword: "huele de noche", displayName: "Huele de noche", wateringFrequency: 5, priority: "media" },
  { keyword: "naranjo", displayName: "Naranjo", wateringFrequency: 5, priority: "media" },
  { keyword: "limon", displayName: "Limón / Lima", wateringFrequency: 5, priority: "media" },
  { keyword: "lima", displayName: "Limón / Lima", wateringFrequency: 5, priority: "media" },
  { keyword: "jacaranda", displayName: "Jacaranda", wateringFrequency: 7, priority: "baja" },
  { keyword: "sabila", displayName: "Sábila", wateringFrequency: 15, priority: "baja" },
  { keyword: "tomillo", displayName: "Tomillo", wateringFrequency: 6, priority: "media" },
  { keyword: "hierbabuena", displayName: "Hierbabuena", wateringFrequency: 3, priority: "alta" },
  { keyword: "menta", displayName: "Menta", wateringFrequency: 3, priority: "alta" },
  { keyword: "perejil", displayName: "Perejil", wateringFrequency: 3, priority: "alta" },
  { keyword: "citronela", displayName: "Citronela", wateringFrequency: 4, priority: "media" },
  { keyword: "coleo", displayName: "Coleo", wateringFrequency: 3, priority: "alta" },
  { keyword: "cuna de moises", displayName: "Cuna de Moisés", wateringFrequency: 5, priority: "alta" },
  { keyword: "anturio", displayName: "Anturio", wateringFrequency: 5, priority: "alta" },
  { keyword: "hoja elegante", displayName: "Hoja elegante", wateringFrequency: 5, priority: "alta" },
  { keyword: "ruda", displayName: "Ruda", wateringFrequency: 6, priority: "media" },
  { keyword: "jazmin", displayName: "Jazmín", wateringFrequency: 4, priority: "media" },
  { keyword: "gardenia", displayName: "Gardenia", wateringFrequency: 3, priority: "alta" },
  { keyword: "pervinca", displayName: "Pervinca rosa", wateringFrequency: 5, priority: "media" },
  { keyword: "lino", displayName: "Lino de Nueva Zelanda", wateringFrequency: 7, priority: "baja" },
  { keyword: "duranta", displayName: "Duranta", wateringFrequency: 6, priority: "media" },
  { keyword: "pasto", displayName: "Pasto", wateringFrequency: 3, priority: "alta" },
];

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function findPlantCareSuggestion(name: string) {
  const normalizedName = normalize(name);

  return plantCareCatalog.find((item) =>
    normalizedName.includes(normalize(item.keyword))
  );
}