import { useEffect, useState } from "react";
import { initialPlants } from "../data/initialPlants";
import type { Plant } from "../types/plant";

const STORAGE_KEY = "raiz-plants";

function loadPlants(): Plant[] {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (!saved) {
    return initialPlants;
  }

  try {
    return JSON.parse(saved);
  } catch {
    return initialPlants;
  }
}

export function usePlants() {
  const [plants, setPlants] = useState<Plant[]>(loadPlants);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(plants));
  }, [plants]);

  const addPlant = (plant: Plant) => {
    setPlants((prev) => [...prev, plant]);
  };

  const updatePlant = (updatedPlant: Plant) => {
    setPlants((prev) =>
      prev.map((plant) => (plant.id === updatedPlant.id ? updatedPlant : plant))
    );
  };

  const deletePlant = (id: string) => {
    setPlants((prev) => prev.filter((plant) => plant.id !== id));
  };

  const waterPlant = (id: string) => {
    setPlants((prev) =>
      prev.map((plant) =>
        plant.id === id
          ? {
              ...plant,
              lastWatering: new Date().toISOString(),
            }
          : plant
      )
    );
  };

  return {
    plants,
    addPlant,
    updatePlant,
    deletePlant,
    waterPlant,
  };
}