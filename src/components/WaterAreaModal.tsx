import { useState } from "react";
import type { Plant } from "../types/plant";

interface WaterAreaModalProps {
  areaName: string;
  plants: Plant[];
  onClose: () => void;
  onConfirm: (plantIds: string[]) => void;
}

export default function WaterAreaModal({
  areaName,
  plants,
  onClose,
  onConfirm,
}: WaterAreaModalProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(
    plants.map((plant) => plant.id)
  );

  const togglePlant = (plantId: string) => {
    setSelectedIds((prev) =>
      prev.includes(plantId)
        ? prev.filter((id) => id !== plantId)
        : [...prev, plantId]
    );
  };

  const handleConfirm = () => {
    if (selectedIds.length === 0) return;

    onConfirm(selectedIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold">💧 Regar {areaName}</h2>
            <p className="text-sm text-gray-500 mt-1">
              Selecciona las plantas que sí regaste.
            </p>
          </div>

          <button onClick={onClose} className="text-gray-500 text-xl">
            ✕
          </button>
        </div>

        <div className="space-y-2">
          {plants.map((plant) => {
            const checked = selectedIds.includes(plant.id);

            return (
              <button
                key={plant.id}
                onClick={() => togglePlant(plant.id)}
                className={`w-full flex items-center justify-between rounded-2xl border p-4 text-left ${
                  checked
                    ? "border-green-500 bg-green-50"
                    : "border-slate-200 bg-white"
                }`}
              >
                <span className="font-medium">🌱 {plant.name}</span>
                <span className="text-xl">{checked ? "☑️" : "⬜"}</span>
              </button>
            );
          })}
        </div>

        <button
          onClick={handleConfirm}
          disabled={selectedIds.length === 0}
          className="w-full bg-green-600 text-white py-3 rounded-2xl font-semibold disabled:bg-gray-300"
        >
          Registrar riego ({selectedIds.length})
        </button>
      </div>
    </div>
  );
}