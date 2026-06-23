import { useHealth } from "../hooks/useHealth";
import { usePlants } from "../hooks/usePlants";
import { useWatering } from "../hooks/useWatering";
import { getPlantStatus } from "../utils/plantStatus";

export default function StatsPage() {
  const { plants } = usePlants();
  const { records: wateringRecords } = useWatering();
  const { records: healthRecords } = useHealth();

  const overdue = plants.filter((plant) => getPlantStatus(plant) === "overdue");
  const warning = plants.filter((plant) => getPlantStatus(plant) === "warning");
  const healthy = plants.filter((plant) => getPlantStatus(plant) === "healthy");

  const latestHealthByPlant = plants.map((plant) => {
    return healthRecords
      .filter((record) => record.plantId === plant.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )[0];
  });

  const excellent = latestHealthByPlant.filter(
    (record) => record?.status === "excellent"
  ).length;

  const regular = latestHealthByPlant.filter(
    (record) => record?.status === "regular"
  ).length;

  const bad = latestHealthByPlant.filter(
    (record) => record?.status === "bad"
  ).length;

  const areaStats = {
    jardin: plants.filter((plant) => plant.area === "jardin").length,
    exterior: plants.filter((plant) => plant.area === "exterior").length,
    interior: plants.filter((plant) => plant.area === "interior").length,
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-3xl font-bold">📊 Estadísticas</h1>
        <p className="text-gray-500">Resumen general de Raíz</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card title="Plantas" value={plants.length} icon="🌱" />
        <Card title="Riegos" value={wateringRecords.length} icon="💧" />
        <Card title="Seguimientos" value={healthRecords.length} icon="📸" />
        <Card title="Atrasadas" value={overdue.length} icon="🔴" />
      </div>

      <section className="bg-white rounded-3xl p-5 shadow-sm">
        <h2 className="text-xl font-bold mb-4">Estado de riego</h2>

        <div className="space-y-3">
          <StatusRow label="🔴 Atrasadas" value={overdue.length} />
          <StatusRow label="🟡 Próximas" value={warning.length} />
          <StatusRow label="🟢 Al día" value={healthy.length} />
        </div>
      </section>

      <section className="bg-white rounded-3xl p-5 shadow-sm">
        <h2 className="text-xl font-bold mb-4">Salud actual</h2>

        <div className="space-y-3">
          <StatusRow label="🟢 Excelente" value={excellent} />
          <StatusRow label="🟡 Regular" value={regular} />
          <StatusRow label="🔴 Mala" value={bad} />
        </div>
      </section>

      <section className="bg-white rounded-3xl p-5 shadow-sm">
        <h2 className="text-xl font-bold mb-4">Distribución por área</h2>

        <div className="space-y-3">
          <StatusRow label="🏡 Jardín" value={areaStats.jardin} />
          <StatusRow label="🌿 Exterior" value={areaStats.exterior} />
          <StatusRow label="🏠 Interior" value={areaStats.interior} />
        </div>
      </section>
    </div>
  );
}

function Card({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: string;
}) {
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm">
      <p className="text-3xl">{icon}</p>
      <p className="text-3xl font-bold mt-2">{value}</p>
      <p className="text-sm text-gray-500">{title}</p>
    </div>
  );
}

function StatusRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-3">
      <span className="font-medium">{label}</span>
      <span className="font-bold">{value}</span>
    </div>
  );
}