import { getBuildTelemetry } from "@/lib/build-telemetry";
import type { Mod } from "@/types/database";

interface BuildSummaryProps {
  mods: Mod[];
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function BuildSummary({ mods }: BuildSummaryProps) {
  const {
    installedCost,
    plannedCost,
    progress,
  } = getBuildTelemetry(mods);

  return (
    <section
      className="open-build__telemetry"
      aria-label="Build progress and investment"
    >
      <div className="open-build__telemetry-primary">
        <div className="open-build__progress">
          <div
            className="open-build__progress-track"
            role="progressbar"
            aria-label="Build progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
          >
            <span style={{ width: `${progress}%` }} />
          </div>
          <span className="open-build__progress-percent">{progress}%</span>
        </div>

        <dl className="open-build__costs">
          <div>
            <dt className="technical-label">INST</dt>
            <dd className="open-build__cost open-build__cost--installed">
              {currencyFormatter.format(installedCost)}
            </dd>
          </div>
          <div>
            <dt className="technical-label">PLAN</dt>
            <dd className="open-build__cost">
              {currencyFormatter.format(plannedCost)}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
