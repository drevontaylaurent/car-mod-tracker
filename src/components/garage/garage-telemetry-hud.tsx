"use client";

import { useEffect, useState } from "react";
import { getVehicleDiagnosticCount } from "@/actions/diagnostics";
import type { GarageModSummary } from "@/types/garage";

interface GarageTelemetryHudProps {
  vehicleId: string;
  summary?: GarageModSummary;
  summaryError?: string;
}

interface DiagnosticCountState {
  vehicleId: string;
  count: number | null;
  error: string | null;
}

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function GarageTelemetryHud({
  vehicleId,
  summary,
  summaryError,
}: GarageTelemetryHudProps) {
  const [diagnosticState, setDiagnosticState] =
    useState<DiagnosticCountState | null>(null);
  const currentDiagnosticState =
    diagnosticState?.vehicleId === vehicleId ? diagnosticState : null;

  useEffect(() => {
    let isCurrent = true;

    async function loadDiagnosticCount() {
      try {
        const result = await getVehicleDiagnosticCount(vehicleId);
        if (!isCurrent) return;

        setDiagnosticState(
          result.success
            ? { vehicleId, count: result.data, error: null }
            : { vehicleId, count: null, error: result.error },
        );
      } catch (error) {
        console.error("Could not load active vehicle diagnostic count.", error);
        if (isCurrent) {
          setDiagnosticState({
            vehicleId,
            count: null,
            error: "Could not load the diagnostic count.",
          });
        }
      }
    }

    void loadDiagnosticCount();
    return () => {
      isCurrent = false;
    };
  }, [vehicleId]);

  const installedValue = summaryError
    ? "Unavailable"
    : currencyFormatter.format(summary?.installedCost ?? 0);
  const plannedValue = summaryError
    ? "Unavailable"
    : currencyFormatter.format(summary?.plannedCost ?? 0);
  const modsValue = summaryError
    ? "Unavailable"
    : String(summary?.totalModCount ?? 0);
  const diagnosticValue = currentDiagnosticState?.error
    ? "Unavailable"
    : currentDiagnosticState?.count === null ||
        currentDiagnosticState?.count === undefined
      ? "—"
      : String(currentDiagnosticState.count);
  const diagnosticLabel = currentDiagnosticState?.error
    ? `Stored diagnostic count unavailable: ${currentDiagnosticState.error}`
    : currentDiagnosticState?.count === null ||
        currentDiagnosticState?.count === undefined
      ? "Loading stored diagnostic count"
      : `${currentDiagnosticState.count} stored diagnostic records`;

  return (
    <section
      className="garage-telemetry-hud"
      aria-label="Active vehicle telemetry"
      data-vehicle-id={vehicleId}
    >
      <dl className="garage-telemetry-hud__grid">
        <div className="garage-telemetry-hud__metric garage-telemetry-hud__metric--installed">
          <dt>INST</dt>
          <dd title={summaryError}>{installedValue}</dd>
        </div>
        <div className="garage-telemetry-hud__metric">
          <dt>PLAN</dt>
          <dd title={summaryError}>{plannedValue}</dd>
        </div>
        <div className="garage-telemetry-hud__metric">
          <dt>MODS</dt>
          <dd title={summaryError}>{modsValue}</dd>
        </div>
        <div className="garage-telemetry-hud__metric garage-telemetry-hud__metric--obd">
          <dt>OBD</dt>
          <dd aria-label={diagnosticLabel} title={currentDiagnosticState?.error ?? undefined}>
            {diagnosticValue}
          </dd>
        </div>
      </dl>
    </section>
  );
}
