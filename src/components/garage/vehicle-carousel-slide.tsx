import { VehicleCard } from "@/components/garage/vehicle-card";
import type { GarageModSummary } from "@/types/garage";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface VehicleCarouselSlideProps {
  vehicle: VehicleWithMedia;
  position: number;
  total: number;
  summary?: GarageModSummary;
  summaryError?: string;
  isActive: boolean;
  onBeforeDelete: (vehicleId: string) => void;
  onSelectVehicle: (vehicleId: string) => void;
}

export function VehicleCarouselSlide({
  vehicle,
  position,
  total,
  summary,
  summaryError,
  isActive,
  onBeforeDelete,
  onSelectVehicle,
}: VehicleCarouselSlideProps) {
  return (
    <div
      className="garage-carousel__slide"
      data-vehicle-id={vehicle.id}
      data-active={isActive}
      role="group"
      aria-roledescription="slide"
      aria-label={`Vehicle ${position} of ${total}`}
    >
      <VehicleCard
        vehicle={vehicle}
        summary={summary}
        summaryError={summaryError}
        isActive={isActive}
        onSelect={() => onSelectVehicle(vehicle.id)}
        onBeforeDelete={() => onBeforeDelete(vehicle.id)}
      />
    </div>
  );
}
