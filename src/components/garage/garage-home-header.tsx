import { GarageSpecsControl } from "@/components/garage/garage-specs-control";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface GarageHomeHeaderProps {
  vehicle?: VehicleWithMedia;
  onAddVehicle: () => void;
}

export function GarageHomeHeader({
  vehicle,
  onAddVehicle,
}: GarageHomeHeaderProps) {
  return (
    <header className="garage-home-header">
      <GarageSpecsControl vehicle={vehicle} />
      <button
        type="button"
        className="garage-home-header__add"
        onClick={onAddVehicle}
      >
        <span aria-hidden="true">+</span> Add Vehicle
      </button>
    </header>
  );
}
