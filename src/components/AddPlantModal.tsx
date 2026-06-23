import { useEffect, useState } from "react";
import { findPlantCareSuggestion } from "../data/plantCareCatalog";
import type { Plant } from "../types/plant";

interface AddPlantModalProps {
  plantToEdit?: Plant;
  onClose: () => void;
  onSave: (plant: Plant) => void;
}

export default function AddPlantModal({
  plantToEdit,
  onClose,
  onSave,
}: AddPlantModalProps) {
  const [name, setName] = useState(plantToEdit?.name ?? "");
  const [area, setArea] = useState<Plant["area"]>(
    plantToEdit?.area ?? "jardin"
  );
  const [plantingType, setPlantingType] = useState<Plant["plantingType"]>(
    plantToEdit?.plantingType ?? "maceta"
  );
  const [light, setLight] = useState<Plant["light"]>(
    plantToEdit?.light ?? "media_luz"
  );
  const [wateringFrequency, setWateringFrequency] = useState(
    plantToEdit?.wateringFrequency ?? 7
  );
  const [priority, setPriority] = useState<Plant["priority"]>(
    plantToEdit?.priority ?? "media"
  );
  const [notes, setNotes] = useState(plantToEdit?.notes ?? "");

  const suggestion = findPlantCareSuggestion(name);

  useEffect(() => {
    if (!plantToEdit && suggestion && name.trim().length >= 3) {
      setWateringFrequency(suggestion.wateringFrequency);
      setPriority(suggestion.priority);

      if (!notes.trim() && suggestion.notes) {
        setNotes(suggestion.notes);
      }
    }
  }, [name, plantToEdit, suggestion, notes]);

  const handleSave = () => {
    if (!name.trim()) return;

    onSave({
      id: plantToEdit?.id ?? crypto.randomUUID(),
      name: name.trim(),
      area,
      plantingType,
      light,
      wateringFrequency,
      priority,
      notes: notes.trim(),
      lastWatering: plantToEdit?.lastWatering,
      createdAt: plantToEdit?.createdAt ?? new Date().toISOString(),
      suggestedFrequency: plantToEdit?.suggestedFrequency,
      learningLevel: plantToEdit?.learningLevel,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            {plantToEdit ? "Editar planta" : "Nueva planta"}
          </h2>

          <button onClick={onClose} className="text-gray-500 text-xl">
            ✕
          </button>
        </div>

        <div>
          <label className="block font-medium mb-2">Nombre de la planta</label>

          <input
            className="w-full border rounded-2xl p-3"
            placeholder="Ej. Romero"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          {!plantToEdit && suggestion && (
            <div className="mt-2 bg-green-50 text-green-700 rounded-2xl p-3 text-xs">
              Sugerencia encontrada: {suggestion.displayName}. Frecuencia inicial{" "}
              {suggestion.wateringFrequency} días.
            </div>
          )}

          {!plantToEdit && name.trim().length >= 3 && !suggestion && (
            <div className="mt-2 bg-slate-50 text-slate-500 rounded-2xl p-3 text-xs">
              Sin sugerencia inicial. Raíz aprenderá con tus primeros riegos.
            </div>
          )}
        </div>

        <div>
          <label className="block font-medium mb-2">Área</label>

          <select
            className="w-full border rounded-2xl p-3"
            value={area}
            onChange={(event) => setArea(event.target.value as Plant["area"])}
          >
            <option value="jardin">🏡 Jardín</option>
            <option value="exterior">🌿 Exterior</option>
            <option value="interior">🏠 Interior</option>
          </select>
        </div>

        <div>
          <label className="block font-medium mb-2">Dónde está plantada</label>

          <select
            className="w-full border rounded-2xl p-3"
            value={plantingType}
            onChange={(event) =>
              setPlantingType(event.target.value as Plant["plantingType"])
            }
          >
            <option value="maceta">🪴 Maceta</option>
            <option value="suelo">🌱 Suelo directo</option>
          </select>

          <p className="text-xs text-gray-500 mt-2">
            Las plantas en maceta suelen secarse más rápido que las plantadas en
            suelo.
          </p>
        </div>

        <div>
          <label className="block font-medium mb-2">Luz que recibe</label>

          <select
            className="w-full border rounded-2xl p-3"
            value={light}
            onChange={(event) => setLight(event.target.value as Plant["light"])}
          >
            <option value="sol">☀️ Sol directo</option>
            <option value="media_luz">⛅ Media luz</option>
            <option value="sombra">🌑 Sombra</option>
          </select>

          <p className="text-xs text-gray-500 mt-2">
            A más sol y calor, normalmente necesitará revisión más frecuente.
          </p>
        </div>

        <div>
          <label className="block font-medium mb-2">Frecuencia de riego</label>

          <input
            className="w-full border rounded-2xl p-3"
            type="number"
            min={1}
            value={wateringFrequency}
            onChange={(event) =>
              setWateringFrequency(Number(event.target.value))
            }
          />

          <p className="text-xs text-gray-500 mt-2">
            Cada cuántos días normalmente revisas o riegas esta planta.
          </p>
        </div>

        <div>
          <label className="block font-medium mb-2">Nivel de atención</label>

          <select
            className="w-full border rounded-2xl p-3"
            value={priority}
            onChange={(event) =>
              setPriority(event.target.value as Plant["priority"])
            }
          >
            <option value="alta">🔴 Alta</option>
            <option value="media">🟡 Media</option>
            <option value="baja">🟢 Baja</option>
          </select>

          <p className="text-xs text-gray-500 mt-2">
            Alta = sensible al retraso. Media = tolera algunos días. Baja = muy
            resistente.
          </p>
        </div>

        <div>
          <label className="block font-medium mb-2">Notas</label>

          <textarea
            className="w-full border rounded-2xl p-3 min-h-24"
            placeholder="Ej. Revisar humedad antes de regar."
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        </div>

        <button
          onClick={handleSave}
          className="w-full bg-green-600 text-white py-3 rounded-2xl font-semibold"
        >
          {plantToEdit ? "Guardar cambios" : "Guardar planta"}
        </button>
      </div>
    </div>
  );
}