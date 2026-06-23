export interface HealthRecord {
  id: string;

  plantId: string;

  status: "excellent" | "regular" | "bad";

  notes?: string;

  createdAt: string;
}