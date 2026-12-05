import { getBuildTelemetry } from "@/lib/build-telemetry";
import type { Mod } from "@/types/database";

interface BuildSummaryProps {
  mods: Mod[];
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function BuildSummary({ mods }: BuildSummaryProps) {
  const {
    installedCost,
    plannedCost,
    progress,
  } = getBuildTelemetry(mods);

  return (
    <section className="open-build__telemetry" aria-label="Vehicle build telemetry">
      <div className="open-build__telemetry-primary">
        <section className="open-build__progress" aria-labelledby="build-progress-heading">
          <div className="open-build__progress-heading">
            <h2 id="build-progress-heading" className="technical-label">
              Tracked build progress
            </h2>
            <span className="open-build__progress-percent">{progress}%</span>
          </div>
          <div
            className="open-build__progress-track"
            role="progressbar"
            aria-label="Tracked modifications installed"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
        </section>

        <dl className="open-build__costs">
          <div>
            <dt className="technical-label">Installed cost</dt>
            <dd className="open-build__cost open-build__cost--installed">
              {currencyFormatter.format(installedCost)}
            </dd>
          </div>
          <div>
            <dt className="technical-label">Planned cost</dt>
            <dd className="open-build__cost">
              {currencyFormatter.format(plannedCost)}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
