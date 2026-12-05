import type { BuildTimelineMetrics } from "@/lib/build-timeline";
import type { Mod } from "@/types/database";

interface BuildTimelineSummaryProps {
  metrics: BuildTimelineMetrics;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value.slice(0, 10)}T00:00:00.000Z`));
}

export function BuildTimelineSummary({ metrics }: BuildTimelineSummaryProps) {
  return (
    <section
      className="build-timeline__summary"
      aria-labelledby="build-timeline-summary-heading"
    >
      <header className="build-timeline__summary-header">
        <div>
          <h3 id="build-timeline-summary-heading">TOTAL PHASES COST</h3>
        </div>
      </header>
      <div className="build-timeline__summary-progress">
        <div className="build-timeline__summary-progress-copy">
          <strong>{metrics.overallProgressPercent}%</strong>
          <span>
            {metrics.installedModCount} / {metrics.totalModCount} phased mods
            installed
          </span>
          <strong className="build-timeline__summary-total-cost">
            {currencyFormatter.format(metrics.trackedPhaseCost)}
          </strong>
        </div>
        <div
          className="build-timeline__summary-progress-track"
          role="progressbar"
          aria-label="Phased modifications installed"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={metrics.overallProgressPercent}
        >
          <span style={{ width: `${metrics.overallProgressPercent}%` }} />
        </div>
      </div>
      <dl className="build-timeline__investment-breakdown">
        <div data-status="Installed">
          <dt>Installed</dt>
          <dd>{currencyFormatter.format(metrics.installedInvestment)}</dd>
        </div>
        <div data-status="Ordered">
          <dt>Ordered</dt>
          <dd>{currencyFormatter.format(metrics.orderedInvestment)}</dd>
        </div>
        <div data-status="Wishlist">
          <dt>Planned</dt>
          <dd>{currencyFormatter.format(metrics.plannedInvestment)}</dd>
        </div>
      </dl>
    </section>
  );
}

export function BuildTimelineHistory({ mods }: { mods: Mod[] }) {
  const recent = mods
    .filter((mod) => mod.status === "Installed" && mod.install_date)
    .sort((a, b) => (b.install_date ?? "").localeCompare(a.install_date ?? ""))
    .slice(0, 5);

  if (recent.length === 0) {
    return null;
  }

  return (
    <section
      className="build-timeline__summary build-timeline__history"
      aria-labelledby="build-timeline-history-heading"
    >
      <h3 id="build-timeline-history-heading">Recent Build History</h3>
      <ul>
        {recent.map((mod) => (
          <li key={mod.id}>
            <span className="build-timeline__history-name">
              {mod.part_name} Installed
            </span>
            <time dateTime={mod.install_date ?? undefined}>
              {formatDate(mod.install_date ?? "")}
            </time>
          </li>
        ))}
      </ul>
    </section>
  );
}
