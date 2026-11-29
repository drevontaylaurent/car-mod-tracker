import type {
  DiagnosticSeverity,
  VehicleDiagnosticInsert,
} from "@/types/diagnostics";

interface DiagnosticInsertInput {
  vehicleId: string;
  userId: string;
  code: string;
  severity: DiagnosticSeverity;
  description?: string | null;
}

export function buildDiagnosticInsert({
  vehicleId,
  userId,
  code,
  severity,
  description,
}: DiagnosticInsertInput): VehicleDiagnosticInsert & Record<string, unknown> {
  return {
    vehicle_id: vehicleId,
    user_id: userId,
    code,
    description: description ?? null,
    severity,
    status: "active",
    notes: null,
    resolved_at: null,
  };
}