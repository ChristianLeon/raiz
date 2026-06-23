import { useState } from "react";

interface HealthModalProps {
  plantName: string;
  onClose: () => void;
  onSave: (status: "excellent" | "regular" | "bad", notes: string) => void;
}

export default function HealthModal({
  plantName,
  onClose,
  onSave,
}: HealthModalProps) {
  const [status, setStatus] = useState<"excellent" | "regular" | "bad">(
    "excellent"
  );

  const [notes, setNotes] = useState("");

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center">
      <div className="bg-white w-full max-w-md rounded-t-3xl p-5 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-start gap-3">
          <div>
            <h2 className="text-2xl font-bold">📸 Seguimiento</h2>
            <p className="text-gray-500 mt-1">{plantName}</p>
          </div>

          <button onClick={onClose} className="text-gray-500 text-xl">
            ✕
          </button>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => setStatus("excellent")}
            className={`w-full p-4 rounded-2xl border text-left font-semibold ${
              status === "excellent"
                ? "bg-green-50 border-green-500"
                : "border-slate-200"
            }`}
          >
            🟢 Excelente
          </button>

          <button
            onClick={() => setStatus("regular")}
            className={`w-full p-4 rounded-2xl border text-left font-semibold ${
              status === "regular"
                ? "bg-yellow-50 border-yellow-500"
                : "border-slate-200"
            }`}
          >
            🟡 Regular
          </button>

          <button
            onClick={() => setStatus("bad")}
            className={`w-full p-4 rounded-2xl border text-left font-semibold ${
              status === "bad"
                ? "bg-red-50 border-red-500"
                : "border-slate-200"
            }`}
          >
            🔴 Mala
          </button>
        </div>

        <textarea
          className="w-full border rounded-2xl p-3 min-h-28"
          placeholder="Observaciones..."
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />

        <button
          onClick={() => {
            onSave(status, notes.trim());
            onClose();
          }}
          className="w-full bg-green-600 text-white py-3 rounded-2xl font-semibold"
        >
          Guardar seguimiento
        </button>
      </div>
    </div>
  );
}