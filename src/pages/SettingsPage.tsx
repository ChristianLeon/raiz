import { useRef } from "react";

const STORAGE_KEYS = {
  plants: "raiz-plants",
  watering: "raiz-watering",
  health: "raiz-health",
};

export default function SettingsPage() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const exportBackup = () => {
    const backup = {
      app: "Raíz",
      version: "1.0",
      exportedAt: new Date().toISOString(),
      data: {
        plants: JSON.parse(localStorage.getItem(STORAGE_KEYS.plants) || "[]"),
        watering: JSON.parse(
          localStorage.getItem(STORAGE_KEYS.watering) || "[]"
        ),
        health: JSON.parse(localStorage.getItem(STORAGE_KEYS.health) || "[]"),
      },
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `raiz-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;

    link.click();

    URL.revokeObjectURL(url);
  };

  const importBackup = async (file: File) => {
    try {
      const text = await file.text();
      const backup = JSON.parse(text);

      if (
        !backup?.data?.plants ||
        !backup?.data?.watering ||
        !backup?.data?.health
      ) {
        alert("El archivo no parece ser un respaldo válido de Raíz.");
        return;
      }

      const confirmed = confirm(
        "Esto reemplazará todos los datos actuales de Raíz. ¿Continuar?"
      );

      if (!confirmed) return;

      localStorage.setItem(
        STORAGE_KEYS.plants,
        JSON.stringify(backup.data.plants)
      );

      localStorage.setItem(
        STORAGE_KEYS.watering,
        JSON.stringify(backup.data.watering)
      );

      localStorage.setItem(
        STORAGE_KEYS.health,
        JSON.stringify(backup.data.health)
      );

      alert("Respaldo importado correctamente. La app se recargará.");
      window.location.reload();
    } catch {
      alert("No se pudo importar el respaldo.");
    }
  };

  const clearData = () => {
    const confirmed = confirm(
      "Esto eliminará todas tus plantas, riegos y seguimientos. ¿Continuar?"
    );

    if (!confirmed) return;

    localStorage.removeItem(STORAGE_KEYS.plants);
    localStorage.removeItem(STORAGE_KEYS.watering);
    localStorage.removeItem(STORAGE_KEYS.health);

    alert("Datos eliminados. La app se recargará.");
    window.location.reload();
  };

  return (
    <div className="space-y-4 pb-24">
      <div>
        <h1 className="text-3xl font-bold">⚙️ Configuración</h1>
        <p className="text-gray-500">Respaldo y mantenimiento de Raíz</p>
      </div>

      <section className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
        <h2 className="text-xl font-bold">Respaldo</h2>

        <button
          onClick={exportBackup}
          className="w-full bg-green-600 text-white py-3 rounded-2xl font-semibold"
        >
          📤 Exportar respaldo
        </button>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full bg-slate-100 text-slate-700 py-3 rounded-2xl font-semibold"
        >
          📥 Importar respaldo
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];

            if (file) {
              importBackup(file);
            }
          }}
        />

        <p className="text-xs text-gray-500">
          El respaldo guarda plantas, riegos y seguimientos en un archivo JSON.
        </p>
      </section>

      <section className="bg-white rounded-3xl p-5 shadow-sm space-y-3">
        <h2 className="text-xl font-bold text-red-600">Zona de riesgo</h2>

        <button
          onClick={clearData}
          className="w-full bg-red-50 text-red-600 py-3 rounded-2xl font-semibold"
        >
          🧹 Eliminar todos los datos
        </button>

        <p className="text-xs text-gray-500">
          Usa esto solo si quieres reiniciar Raíz desde cero.
        </p>
      </section>
    </div>
  );
}