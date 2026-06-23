import { useMemo, useState } from "react";
import AddPlantModal from "../components/AddPlantModal";
import HealthModal from "../components/HealthModal";
import { useHealth } from "../hooks/useHealth";
import { usePlants } from "../hooks/usePlants";
import { useWatering } from "../hooks/useWatering";
import type { Plant } from "../types/plant";
import { calculateSuggestedFrequency } from "../utils/frequencyAdvisor";

const areaLabels = {
  jardin: "Jardín",
  exterior: "Exterior",
  interior: "Interior",
};

const priorityLabels = {
  alta: "Alta atención",
  media: "Atención media",
  baja: "Resistente",
};

const healthLabels = {
  excellent: "🟢 Excelente",
  regular: "🟡 Regular",
  bad: "🔴 Mala",
};

type AreaFilter = "todas" | Plant["area"];

function formatLastWatering(date?: string) {
  if (!date) return "Nunca";

  const diffDays = Math.floor(
    (new Date().getTime() - new Date(date).getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return "Hoy";
  if (diffDays === 1) return "Ayer";
  return `Hace ${diffDays} días`;
}

function formatWateringDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function getNextWatering(lastWatering: string | undefined, frequency: number) {
  if (!lastWatering) return "Pendiente";

  const next = new Date(lastWatering);
  next.setDate(next.getDate() + frequency);

  const diffDays = Math.ceil(
    (next.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays <= 0) return "Hoy";
  if (diffDays === 1) return "Mañana";
  return `En ${diffDays} días`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function getAreaIcon(area: Plant["area"]) {
  if (area === "jardin") return "🏡";
  if (area === "exterior") return "🌿";
  return "🏠";
}

function getPlantingIcon(type?: Plant["plantingType"]) {
  if (type === "suelo") return "🌱";
  return "🪴";
}

function getPlantingLabel(type?: Plant["plantingType"]) {
  if (type === "suelo") return "Suelo";
  if (type === "maceta") return "Maceta";
  return "N/D";
}

function getLightIcon(light?: Plant["light"]) {
  if (light === "sol") return "☀️";
  if (light === "media_luz") return "⛅";
  if (light === "sombra") return "🌑";
  return "💡";
}

function getLightLabel(light?: Plant["light"]) {
  if (light === "sol") return "Sol";
  if (light === "media_luz") return "Media";
  if (light === "sombra") return "Sombra";
  return "N/D";
}

function InfoBox({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-slate-50 rounded-2xl p-3 text-center">
      <div className="text-lg">{icon}</div>
      <div className="text-[10px] text-gray-500 uppercase tracking-wide">
        {label}
      </div>
      <div className="text-xs font-semibold mt-1">{value}</div>
    </div>
  );
}

export default function PlantsPage() {
  const { plants, addPlant, updatePlant, deletePlant, waterPlant } =
    usePlants();

  const { records: wateringRecords, addRecord } = useWatering();
  const { records: healthRecords, addRecord: addHealthRecord } = useHealth();

  const [showAddModal, setShowAddModal] = useState(false);
  const [plantToEdit, setPlantToEdit] = useState<Plant | null>(null);
  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null);
  const [expandedPlantId, setExpandedPlantId] = useState<string | null>(null);
  const [expandedHistoryPlantId, setExpandedHistoryPlantId] = useState<
    string | null
  >(null);
  const [search, setSearch] = useState("");
  const [areaFilter, setAreaFilter] = useState<AreaFilter>("todas");

  const selectedPlant = plants.find((plant) => plant.id === selectedPlantId);

  const latestHealthByPlant = useMemo(() => {
    return healthRecords.reduce<Record<string, (typeof healthRecords)[number]>>(
      (acc, record) => {
        const current = acc[record.plantId];

        if (
          !current ||
          new Date(record.createdAt) > new Date(current.createdAt)
        ) {
          acc[record.plantId] = record;
        }

        return acc;
      },
      {}
    );
  }, [healthRecords]);

  const filteredPlants = plants.filter((plant) => {
    const matchesSearch = plant.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesArea = areaFilter === "todas" || plant.area === areaFilter;

    return matchesSearch && matchesArea;
  });

  const handleWaterPlant = (plantId: string) => {
    waterPlant(plantId);
    addRecord(plantId);
  };

  const handleDeletePlant = (plantId: string, plantName: string) => {
    if (confirm(`¿Eliminar ${plantName}?`)) {
      deletePlant(plantId);
    }
  };

  const handleUpdateFrequency = (plant: Plant, newFrequency: number) => {
    updatePlant({
      ...plant,
      wateringFrequency: newFrequency,
      suggestedFrequency: newFrequency,
    });
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-3xl font-bold">🌱 Mis Plantas</h1>
        <p className="text-gray-500">{plants.length} registradas</p>
      </div>

      <div className="bg-white rounded-3xl p-4 shadow-sm space-y-3 sticky top-0 z-10">
        <input
          className="w-full bg-slate-100 rounded-2xl p-3 outline-none"
          placeholder="🔍 Buscar planta..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {[
            { id: "todas", label: "Todas" },
            { id: "jardin", label: "🏡 Jardín" },
            { id: "exterior", label: "🌿 Exterior" },
            { id: "interior", label: "🏠 Interior" },
          ].map((filter) => (
            <button
              key={filter.id}
              onClick={() => setAreaFilter(filter.id as AreaFilter)}
              className={`px-4 py-2 rounded-full text-sm whitespace-nowrap ${
                areaFilter === filter.id
                  ? "bg-green-600 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {plants.length === 0 && (
        <div className="bg-white rounded-3xl p-6 text-center text-gray-500 shadow-sm">
          <p className="text-4xl mb-3">🪴</p>
          <p className="font-medium">Aún no tienes plantas registradas.</p>
          <p className="text-sm mt-1">
            Toca el botón + para agregar la primera.
          </p>
        </div>
      )}

      {plants.length > 0 && filteredPlants.length === 0 && (
        <div className="bg-white rounded-3xl p-6 text-center text-gray-500 shadow-sm">
          No encontré plantas con ese filtro.
        </div>
      )}

      {filteredPlants.map((plant) => {
        const latestHealth = latestHealthByPlant[plant.id];

        const plantWateringRecords = wateringRecords
          .filter((record) => record.plantId === plant.id)
          .sort(
            (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
          );

        const advisor = calculateSuggestedFrequency(plant, wateringRecords);
        const isExpanded = expandedPlantId === plant.id;
        const isHistoryExpanded = expandedHistoryPlantId === plant.id;

        return (
          <div key={plant.id} className="bg-white rounded-3xl p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <h2 className="font-bold text-xl">🌱 {plant.name}</h2>
              </div>

              {latestHealth && (
                <span className="text-xs bg-slate-100 px-3 py-1 rounded-full whitespace-nowrap">
                  {healthLabels[latestHealth.status]}
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <InfoBox
                icon={getAreaIcon(plant.area)}
                label="Área"
                value={areaLabels[plant.area]}
              />

              <InfoBox
                icon={getPlantingIcon(plant.plantingType)}
                label="Plantada"
                value={getPlantingLabel(plant.plantingType)}
              />

              <InfoBox
                icon={getLightIcon(plant.light)}
                label="Luz"
                value={getLightLabel(plant.light)}
              />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="bg-slate-100 rounded-full px-3 py-2 text-center">
                <p className="text-xs font-medium text-slate-700">
                  {priorityLabels[plant.priority]}
                </p>
              </div>

              <div className="bg-slate-100 rounded-full px-3 py-2 text-center">
                <p className="text-xs font-medium text-slate-700">
                  Frec. actual: {plant.wateringFrequency} días
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-2xl p-3">
                <p className="text-xs text-gray-500">Último riego</p>
                <p className="font-semibold">
                  {formatLastWatering(plant.lastWatering)}
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-3">
                <p className="text-xs text-gray-500">Próximo riego</p>
                <p className="font-semibold">
                  {getNextWatering(plant.lastWatering, plant.wateringFrequency)}
                </p>
              </div>
            </div>

            {advisor.shouldSuggestUpdate && (
              <div className="mt-3 bg-amber-50 border border-amber-200 rounded-2xl p-3">
                <p className="text-sm font-semibold text-amber-800">
                  Recomendación disponible
                </p>
                <p className="text-xs text-amber-700 mt-1">
                  Actual: {plant.wateringFrequency} días · Sugerida:{" "}
                  {advisor.suggestedFrequency} días
                </p>

                <button
                  onClick={() =>
                    handleUpdateFrequency(plant, advisor.suggestedFrequency)
                  }
                  className="mt-3 w-full bg-green-600 text-white py-3 rounded-2xl font-semibold"
                >
                  Actualizar frecuencia
                </button>
              </div>
            )}

            {isExpanded && (
              <>
                <div className="mt-3 rounded-3xl bg-gradient-to-br from-emerald-50 to-sky-50 p-4 border border-emerald-100">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-emerald-700">
                        Frecuencia sugerida
                      </p>

                      <p className="text-2xl font-bold text-slate-900 mt-1">
                        Cada {advisor.suggestedFrequency} días
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                      🤖
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div className="bg-white/80 rounded-2xl p-3">
                      <p className="text-xs text-gray-500">Aprendizaje</p>
                      <p className="font-semibold text-sm">
                        {capitalize(advisor.learningLevel)}
                      </p>
                    </div>

                    <div className="bg-white/80 rounded-2xl p-3">
                      <p className="text-xs text-gray-500">Riegos usados</p>
                      <p className="font-semibold text-sm">
                        {advisor.wateringCount}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 text-xs text-gray-500 space-y-1">
                    {advisor.catalogName && (
                      <p>📚 Catálogo: {advisor.catalogName}</p>
                    )}
                    {advisor.realAverage && (
                      <p>📈 Promedio real: {advisor.realAverage} días</p>
                    )}
                    <p>🌿 Ajuste contexto: {advisor.contextFrequency} días</p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    setExpandedHistoryPlantId(
                      isHistoryExpanded ? null : plant.id
                    )
                  }
                  className="mt-3 w-full bg-slate-50 text-slate-700 py-3 rounded-2xl text-sm font-semibold"
                >
                  {isHistoryExpanded ? "Ocultar historial" : "💧 Ver historial"}{" "}
                  ({plantWateringRecords.length})
                </button>

                {isHistoryExpanded && (
                  <div className="mt-3 bg-slate-50 rounded-2xl p-3">
                    {plantWateringRecords.length === 0 ? (
                      <p className="text-sm text-gray-500">
                        Esta planta aún no tiene riegos registrados.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {plantWateringRecords.map((record) => (
                          <div
                            key={record.id}
                            className="bg-white rounded-xl p-3 flex justify-between items-center"
                          >
                            <span className="text-sm font-medium">
                              💧 Riego
                            </span>
                            <span className="text-xs text-gray-500">
                              {formatWateringDate(record.date)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            <div className="grid grid-cols-2 gap-3 mt-4">
              <button
                onClick={() => handleWaterPlant(plant.id)}
                className="bg-green-600 text-white py-3 rounded-2xl font-semibold"
              >
                💧 Regar
              </button>

              <button
                onClick={() => setExpandedPlantId(isExpanded ? null : plant.id)}
                className="bg-slate-100 text-slate-700 py-3 rounded-2xl font-semibold"
              >
                {isExpanded ? "Cerrar" : "Ver detalle"}
              </button>
            </div>

            {isExpanded && (
              <div className="grid grid-cols-2 gap-3 mt-3">
                <button
                  onClick={() => setSelectedPlantId(plant.id)}
                  className="bg-slate-100 text-slate-700 py-3 rounded-2xl font-semibold"
                >
                  📸 Seguimiento
                </button>

                <button
                  onClick={() => setPlantToEdit(plant)}
                  className="bg-slate-100 text-slate-700 py-3 rounded-2xl font-semibold"
                >
                  ✏️ Editar
                </button>

                <button
                  onClick={() => handleDeletePlant(plant.id, plant.name)}
                  className="col-span-2 bg-red-50 text-red-600 py-3 rounded-2xl font-semibold"
                >
                  Eliminar
                </button>
              </div>
            )}
          </div>
        );
      })}

      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-24 right-6 bg-green-600 text-white w-14 h-14 rounded-full text-3xl shadow-lg"
      >
        +
      </button>

      {showAddModal && (
        <AddPlantModal
          onClose={() => setShowAddModal(false)}
          onSave={addPlant}
        />
      )}

      {plantToEdit && (
        <AddPlantModal
          plantToEdit={plantToEdit}
          onClose={() => setPlantToEdit(null)}
          onSave={updatePlant}
        />
      )}

      {selectedPlant && (
        <HealthModal
          plantName={selectedPlant.name}
          onClose={() => setSelectedPlantId(null)}
          onSave={(status, notes) => {
            addHealthRecord(selectedPlant.id, status, notes);
          }}
        />
      )}
    </div>
  );
}