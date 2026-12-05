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
  const isResolved = diagnostic.status === "resolved";
  const statusLabel = isResolved ? "Fixed" : "Active";

  return (
    <li
      className="open-build__diagnostic-row"
      role="button"
      tabIndex={0}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest("button")) return;
        event.currentTarget
          .querySelector<HTMLButtonElement>(".open-build__diagnostic-severity")
          ?.click();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.currentTarget
            .querySelector<HTMLButtonElement>(".open-build__diagnostic-severity")
            ?.click();
        }
      }}
      data-status={diagnostic.status}
      data-severity={diagnostic.severity}
    >
      <div className="open-build__diagnostic-main">
        <div className="open-build__diagnostic-identity">
          <div className="open-build__diagnostic-code-line">
            <strong
              className="open-build__diagnostic-code"
              data-severity={diagnostic.severity}
              data-status={diagnostic.status}
            >
              {diagnostic.code}
            </strong>

            <span className="open-build__diagnostic-status-text">
              {statusLabel}
            </span>
          </div>

            {(diagnostic.description || diagnostic.notes) && (
              <span className="open-build__diagnostic-notes">
                {diagnostic.description || diagnostic.notes}
              </span>
            )}

        </div>

        <DiagnosticRowControls
          vehicleId={vehicleId}
          diagnostic={diagnostic}
        />
      </div>

      {isResolved && diagnostic.resolved_at && (
        <time
          className="open-build__diagnostic-fixed-date"
          dateTime={diagnostic.resolved_at}
        >
          {diagnostic.resolved_at.slice(0, 10)}
        </time>
      )}
    </li>
  );
}