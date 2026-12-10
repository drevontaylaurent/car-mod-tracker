import { DiagnosticRowControls } from "@/components/diagnostics/diagnostic-row-controls";
import type { VehicleDiagnostic } from "@/types/diagnostics";

interface DiagnosticRowProps {
  vehicleId: string;
  diagnostic: VehicleDiagnostic;
}

export function DiagnosticRow({
  vehicleId,
  diagnostic,
}: DiagnosticRowProps) {
  return (
    <li
      className="open-build__diagnostic-row"
      role="button"
      tabIndex={0}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button")) return;
        event.currentTarget
          .querySelector<HTMLButtonElement>(".open-build__diagnostic-code")
          ?.click();
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.currentTarget
            .querySelector<HTMLButtonElement>(".open-build__diagnostic-code")
            ?.click();
        }
      }}
      data-status={diagnostic.status}
      data-severity={diagnostic.severity}
    >
      <div className="open-build__diagnostic-main">
        <div className="open-build__diagnostic-identity">
          <div className="open-build__diagnostic-code-line">
            <DiagnosticRowControls
              vehicleId={vehicleId}
              diagnostic={diagnostic}
            />
          </div>

          {(diagnostic.description || diagnostic.notes) && (
            <span className="open-build__diagnostic-notes">
              {diagnostic.description || diagnostic.notes}
            </span>
          )}
        </div>

      </div>

      <footer className="open-build__diagnostic-logged-date">
        <span>LOGGED ON</span>
        <span aria-hidden="true">/</span>
        <time dateTime={diagnostic.created_at}>
          {diagnostic.created_at.slice(0, 10)}
        </time>
      </footer>
    </li>
  );
}