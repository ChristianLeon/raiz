import { useState } from "react";
import WaterAreaModal from "../components/WaterAreaModal";
import { useHealth } from "../hooks/useHealth";
import { usePlants } from "../hooks/usePlants";
import { useWatering } from "../hooks/useWatering";
import { useWeather } from "../hooks/useWeather";
import type { Plant } from "../types/plant";
import { calculateSuggestedFrequency } from "../utils/frequencyAdvisor";
import { getPlantStatus } from "../utils/plantStatus";
import { getPlantsToReview } from "../utils/reviewAdvisor";

const areaLabels = {
  jardin: "🏡 Jardín",
  exterior: "🌿 Exterior",
  interior: "🏠 Interior",
};

const healthLabels = {
  excellent: "Excelente",
  regular: "Regular",
  bad: "Mala",
};

const areas = ["jardin", "exterior", "interior"] as const;

type Area = (typeof areas)[number];

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function ActionCard({
  icon,
  title,
  value,
}: {
  icon: string;
  title: string;
  value: number;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
      <p className="text-2xl">{icon}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
      <p className="text-xs text-gray-500">{title}</p>
    </div>
  );
}

export default function TodayPage() {
  const { plants, updatePlant, waterPlant } = usePlants();
  const { records: wateringRecords, addRecord } = useWatering();
  const { records: healthRecords } = useHealth();
  const { weather, loading: weatherLoading, error: weatherError } =
    useWeather("Morelia");

  const [selectedArea, setSelectedArea] = useState<Area | null>(null);

  const overdue = plants.filter((plant) => getPlantStatus(plant) === "overdue");
  const warning = plants.filter((plant) => getPlantStatus(plant) === "warning");
  const healthy = plants.filter((plant) => getPlantStatus(plant) === "healthy");

  const plantsToReview = getPlantsToReview(
    plants,
    wateringRecords,
    healthRecords
  ).slice(0, 5);

  const recommendations = plants
    .map((plant) => ({
      plant,
      advisor: calculateSuggestedFrequency(plant, wateringRecords),
    }))
    .filter((item) => item.advisor.shouldSuggestUpdate)
    .sort((a, b) => b.advisor.difference - a.advisor.difference);

  const healthReviewPlants = plants
    .map((plant) => {
      const latestHealth = healthRecords
        .filter((record) => record.plantId === plant.id)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )[0];

      return { plant, latestHealth };
    })
    .filter(
      (item) =>
        !item.latestHealth ||
        item.latestHealth.status === "regular" ||
        item.latestHealth.status === "bad"
    );

  const latestWatering = [...wateringRecords].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )[0];

  const latestWateringSession = latestWatering?.batchId
    ? wateringRecords.filter((record) => record.batchId === latestWatering.batchId)
    : latestWatering
    ? [latestWatering]
    : [];

  const latestWateringPlant = latestWatering
    ? plants.find((plant) => plant.id === latestWatering.plantId)
    : null;

  const latestWateringLabel = latestWatering
    ? latestWatering.mode === "area" && latestWatering.area
      ? `${areaLabels[latestWatering.area]} · ${latestWateringSession.length} plantas`
      : latestWateringPlant?.name ?? "Planta eliminada"
    : "Sin registros";

  const latestHealth = [...healthRecords].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];

  const latestHealthPlant = latestHealth
    ? plants.find((plant) => plant.id === latestHealth.plantId)
    : null;

  const handleWaterPlants = (plantIds: string[]) => {
    if (!selectedArea) return;

    const batchId = crypto.randomUUID();
    const date = new Date().toISOString();

    plantIds.forEach((plantId) => {
      waterPlant(plantId);
      addRecord(plantId, {
        batchId,
        area: selectedArea,
        mode: "area",
        date,
      });
    });
  };

  const handleUpdateFrequency = (plant: Plant, newFrequency: number) => {
    updatePlant({
      ...plant,
      wateringFrequency: newFrequency,
      suggestedFrequency: newFrequency,
    });
  };

  return (
    <div className="space-y-5 pb-24">
      <div>
        <h1 className="text-4xl font-bold">🌱 Raíz</h1>
        <p className="text-gray-500 mt-1">Hoy</p>
      </div>

      <section className="grid grid-cols-3 gap-3">
        <ActionCard icon="💧" title="Regar hoy" value={overdue.length} />
        <ActionCard icon="📸" title="Revisar" value={healthReviewPlants.length} />
        <ActionCard icon="🧠" title="Ajustar" value={recommendations.length} />
      </section>

      {plantsToReview.length > 0 && (
        <section className="bg-white rounded-3xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold">🎯 Revisar hoy</h2>
            <span className="text-xs bg-green-100 text-green-700 px-3 py-1 rounded-full">
              {plantsToReview.length} plantas
            </span>
          </div>

          <div className="space-y-3">
            {plantsToReview.map((item) => (
              <div key={item.plant.id} className="bg-slate-50 rounded-2xl p-4">
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-semibold">🌱 {item.plant.name}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {areaLabels[item.plant.area]}
                    </p>
                  </div>

                  <span className="text-xs bg-white px-3 py-1 rounded-full h-fit">
                    Prioridad {item.score}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 mt-3">
                  {item.reasons.map((reason) => (
                    <span
                      key={reason}
                      className="text-xs bg-white text-slate-600 px-3 py-1 rounded-full"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="bg-white rounded-3xl p-5 shadow-sm">
        <h2 className="text-lg font-bold mb-3">📍 Actividad reciente</h2>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-50 rounded-2xl p-3">
            <p className="text-xs text-gray-500">💧 Último riego</p>
            <p className="font-semibold mt-1">{latestWateringLabel}</p>

            {latestWatering && (
              <p className="text-xs text-gray-500">
                {formatDateTime(latestWatering.date)}
              </p>
            )}
          </div>

          <div className="bg-slate-50 rounded-2xl p-3">
            <p className="text-xs text-gray-500">📸 Último seguimiento</p>
            {latestHealth ? (
              <>
                <p className="font-semibold mt-1">
                  {latestHealthPlant?.name ?? "Planta eliminada"}
                </p>
                <p className="text-xs text-gray-500">
                  {healthLabels[latestHealth.status]} ·{" "}
                  {formatDateTime(latestHealth.createdAt)}
                </p>
              </>
            ) : (
              <p className="font-semibold mt-1">Sin registros</p>
            )}
          </div>
        </div>
      </section>

      <section className="bg-sky-50 border border-sky-100 rounded-3xl p-5">
        <h2 className="font-bold text-sky-800">🌤️ Clima en Morelia</h2>

        {weatherLoading && (
          <p className="text-sm text-sky-700 mt-1">Cargando clima...</p>
        )}

        {weatherError && (
          <p className="text-sm text-sky-700 mt-1">{weatherError}</p>
        )}

        {weather && (
          <>
            <div className="grid grid-cols-3 gap-2 mt-3">
              <div className="bg-white/80 rounded-2xl p-3 text-center">
                <p className="text-xs text-gray-500">Temp.</p>
                <p className="font-bold">{weather.temperature}°C</p>
              </div>

              <div className="bg-white/80 rounded-2xl p-3 text-center">
                <p className="text-xs text-gray-500">Lluvia</p>
                <p className="font-bold">{weather.rainProbability}%</p>
              </div>

              <div className="bg-white/80 rounded-2xl p-3 text-center">
                <p className="text-xs text-gray-500">Precip.</p>
                <p className="font-bold">{weather.precipitation} mm</p>
              </div>
            </div>

            <p className="text-sm text-sky-700 mt-3">
              {weather.wateringAdvice}
            </p>
          </>
        )}
      </section>

      {recommendations.length > 0 && (
        <section className="bg-white rounded-3xl p-5 shadow-sm">
          <h2 className="text-lg font-bold mb-3">🧠 Recomendaciones de Raíz</h2>

          <div className="space-y-3">
            {recommendations.slice(0, 3).map(({ plant, advisor }) => (
              <div key={plant.id} className="bg-amber-50 rounded-2xl p-4">
                <p className="font-semibold">🌱 {plant.name}</p>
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
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-red-500">{overdue.length}</p>
          <p className="text-xs text-gray-500">Atrasadas</p>
        </div>

        <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-yellow-500">{warning.length}</p>
          <p className="text-xs text-gray-500">Próximas</p>
        </div>

        <div className="bg-white rounded-2xl p-4 text-center shadow-sm">
          <p className="text-2xl font-bold text-green-600">{healthy.length}</p>
          <p className="text-xs text-gray-500">Al día</p>
        </div>
      </div>

      {plants.length === 0 && (
        <div className="bg-white rounded-3xl p-6 text-center text-gray-500 shadow-sm">
          <p className="text-4xl mb-3">🪴</p>
          <p className="font-medium">Aún no tienes plantas registradas.</p>
          <p className="text-sm mt-1">
            Ve a la sección Plantas para agregar la primera.
          </p>
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Riego por área</h2>

        {areas.map((area) => {
          const areaPlants = plants.filter((plant) => plant.area === area);

          return (
            <div key={area} className="bg-white rounded-3xl p-5 shadow-sm">
              <div className="flex justify-between items-center gap-4">
                <div>
                  <h3 className="text-2xl font-bold">{areaLabels[area]}</h3>
                  <p className="text-gray-500">{areaPlants.length} plantas</p>
                </div>

                <button
                  onClick={() => setSelectedArea(area)}
                  disabled={areaPlants.length === 0}
                  className="bg-green-600 text-white px-4 py-3 rounded-2xl font-semibold disabled:bg-gray-300"
                >
                  💧 Regar
                </button>
              </div>
            </div>
          );
        })}
      </section>

      {selectedArea && (
        <WaterAreaModal
          areaName={areaLabels[selectedArea]}
          plants={plants.filter((plant) => plant.area === selectedArea)}
          onClose={() => setSelectedArea(null)}
          onConfirm={handleWaterPlants}
        />
      )}
    </div>
  );
}