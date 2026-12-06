import type { GarageModSummary } from "@/types/garage";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface GarageFleetSummaryProps {
  vehicles: VehicleWithMedia[];
  modSummaries: GarageModSummary[];
  summaryError?: string;
}

function getProgress(summary?: GarageModSummary) {
  if (!summary || summary.totalModCount === 0) return 0;
  return Math.round((summary.installedCount / summary.totalModCount) * 100);
}

export function GarageFleetSummary({
  vehicles,
  modSummaries,
  summaryError,
}: GarageFleetSummaryProps) {
  const summariesByVehicleId = new Map(
    modSummaries.map((summary) => [summary.vehicleId, summary]),
  );
  const progress =
    vehicles.length === 0
      ? 0
      : Math.round(
          vehicles.reduce(
            (total, vehicle) =>
              total + getProgress(summariesByVehicleId.get(vehicle.id)),
            0,
          ) / vehicles.length,
        );
  const installedCost = modSummaries.reduce(
    (total, summary) => total + summary.installedCost,
    0,
  );
  const plannedCost = modSummaries.reduce(
    (total, summary) => total + summary.plannedCost,
    0,
  );

  return (
    <section
      className="fleet-telemetry"
      aria-labelledby="fleet-progress-heading"
      data-installed-cost={summaryError ? undefined : installedCost}
      data-planned-cost={summaryError ? undefined : plannedCost}
    >
      <div className="fleet-telemetry__content">
        <div className="fleet-telemetry__top-row">
          <div className="fleet-telemetry__title-group">
            <h2 id="fleet-progress-heading">Fleet Progress</h2>
            <span className="fleet-telemetry__summary">
              Total across all vehicles
            </span>
          </div>
          <span className="fleet-telemetry__percent">
            {summaryError ? "Unavailable" : `${progress}%`}
          </span>
        </div>
        <div
          className="fleet-telemetry__track"
          role="progressbar"
          aria-label="Average fleet build progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summaryError ? undefined : progress}
        >
          <span style={{ width: summaryError ? "0%" : `${progress}%` }} />
        </div>
      </div>
    </section>
  );
}
