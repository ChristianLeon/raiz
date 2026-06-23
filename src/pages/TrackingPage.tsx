import { useHealth } from "../hooks/useHealth";
import { usePlants } from "../hooks/usePlants";

const healthLabels = {
  excellent: "🟢 Excelente",
  regular: "🟡 Regular",
  bad: "🔴 Mala",
};

function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

export default function TrackingPage() {
  const { plants } = usePlants();
  const { records } = useHealth();

  const plantsWithRecords = plants
    .map((plant) => {
      const plantRecords = records
        .filter((record) => record.plantId === plant.id)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

      return {
        plant,
        records: plantRecords,
        latestRecord: plantRecords[0],
      };
    })
    .filter((item) => item.records.length > 0)
    .sort((a, b) => {
      const dateA = new Date(a.latestRecord.createdAt).getTime();
      const dateB = new Date(b.latestRecord.createdAt).getTime();

      return dateB - dateA;
    });

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-3xl font-bold">📸 Seguimiento</h1>
        <p className="text-gray-500">
          {records.length} registros en {plantsWithRecords.length} plantas
        </p>
      </div>

      {records.length === 0 && (
        <div className="bg-white rounded-3xl p-6 text-center text-gray-500 shadow-sm">
          <p className="text-4xl mb-3">📸</p>
          <p className="font-medium">Aún no tienes seguimientos.</p>
          <p className="text-sm mt-1">
            Registra el estado desde la sección Plantas.
          </p>
        </div>
      )}

      {plantsWithRecords.map(({ plant, records: plantRecords, latestRecord }) => (
        <div key={plant.id} className="bg-white rounded-3xl p-5 shadow-sm">
          <div className="flex justify-between gap-4">
            <div>
              <h2 className="font-bold text-xl">🌱 {plant.name}</h2>
              <p className="text-sm text-gray-500 mt-1">
                Último seguimiento: {formatDate(latestRecord.createdAt)}
              </p>
            </div>

            <span className="text-xs bg-slate-100 px-3 py-1 rounded-full h-fit whitespace-nowrap">
              {healthLabels[latestRecord.status]}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {plantRecords.map((record) => (
              <div key={record.id} className="bg-slate-50 rounded-2xl p-3">
                <div className="flex justify-between gap-3">
                  <p className="font-medium text-sm">
                    {healthLabels[record.status]}
                  </p>

                  <p className="text-xs text-gray-400">
                    {formatDate(record.createdAt)}
                  </p>
                </div>

                {record.notes && (
                  <p className="text-sm text-gray-600 mt-2">{record.notes}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}