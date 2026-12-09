"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteVehicle, updateVehicle } from "@/actions/vehicles";
import { VehicleFields } from "@/components/garage/vehicle-fields";
import { VehiclePhotoManager } from "@/components/garage/vehicle-photo-manager";
import type { VehicleWithMedia } from "@/types/vehicle-media";

interface EditVehicleModalProps {
  vehicle: VehicleWithMedia;
  onClose: () => void;
  allowDelete?: boolean;
  onBeforeDelete?: () => void;
}

const noop = () => {};

export function EditVehicleModal({
  vehicle,
  onClose,
  allowDelete = false,
  onBeforeDelete,
}: EditVehicleModalProps) {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(updateVehicle, undefined);
  const [deleteState, deleteFormAction, isDeleting] = useActionState(
    deleteVehicle,
    undefined,
  );
  const [vin, setVin] = useState(vehicle.vin ?? "");
  const [year, setYear] = useState(vehicle.year?.toString() ?? "");
  const [make, setMake] = useState(vehicle.make ?? "");
  const [model, setModel] = useState(vehicle.model ?? "");
  const [trim, setTrim] = useState(vehicle.trim ?? "");
  const [nickname, setNickname] = useState(vehicle.nickname ?? "");
  const vehicleName =
    vehicle.nickname ||
    [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(" ") ||
    "Vehicle profile";
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] =
    useState(false);
  const isBusy = isPending || isDeleting;

  useEffect(() => {
    if (!deleteState?.success) {
      return;
    }

    onClose();
    router.refresh();
  }, [deleteState, onClose, router]);

  function handleYearChange(value: string) {
    setYear(value);
    setModel("");
    setTrim("");
  }

  function handleMakeChange(value: string) {
    setMake(value);
    setModel("");
    setTrim("");
  }

  function handleModelChange(value: string) {
    setModel(value);
    setTrim("");
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-vehicle-heading"
        aria-describedby="edit-vehicle-description"
        className="surface-primary max-h-[calc(100dvh-2rem)] w-full min-w-0 max-w-2xl overflow-y-auto p-5 sm:p-7"
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="technical-label text-accent">Garage / Vehicle profile</p>
            <h2
              id="edit-vehicle-heading"
              className="mt-2 text-xl font-semibold text-white"
            >
              Edit Vehicle
            </h2>
            <p
              id="edit-vehicle-description"
              className="mt-1 text-sm text-zinc-400"
            >
              Update vehicle details. VIN is optional.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Cancel editing vehicle"
            className="button-ghost h-11 w-11 shrink-0 p-0 text-lg"
          >
            ×
          </button>
        </div>

        <form action={formAction}>
          <input type="hidden" name="vehicleId" value={vehicle.id} />
          <VehicleFields
            mode="manual"
            showVehicleDetails
            vin={vin}
            year={year}
            make={make}
            model={model}
            trim={trim}
            nickname={nickname}
            decodeError=""
            decodeMessage=""
            isDecoding={false}
            onVinChange={setVin}
            onYearChange={handleYearChange}
            onMakeChange={handleMakeChange}
            onModelChange={handleModelChange}
            onTrimChange={setTrim}
            onNicknameChange={setNickname}
            onDecode={noop}
          />
          {state && !state.success && (
            <p role="alert" className="state-message mt-4" data-tone="error">
              {state.error}
            </p>
          )}
          {state?.success && (
            <p role="status" className="state-message mt-4" data-tone="success">
              Vehicle changes saved.
            </p>
          )}
          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="button-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="button-primary"
            >
              {isPending ? "Saving changes..." : "Save Changes"}
            </button>
          </div>
        </form>
        <VehiclePhotoManager
          key={`${vehicle.id}:${vehicle.photo_path ?? "none"}`}
          vehicleId={vehicle.id}
          vehicleName={vehicleName}
          hasPhoto={Boolean(vehicle.photo_path)}
          photoUrl={vehicle.photoUrl}
        />
        {allowDelete && (
          <section
            className="mt-8 border-t border-red-500/30 pt-5"
            aria-labelledby="delete-vehicle-section-heading"
          >
            <h3
              id="delete-vehicle-section-heading"
              className="text-sm font-semibold text-red-200"
            >
              Delete Vehicle
            </h3>
            {!isDeleteConfirmationOpen ? (
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-zinc-400">
                  Remove this vehicle from your garage.
                </p>
                <button
                  type="button"
                  aria-expanded="false"
                  aria-controls="delete-vehicle-confirmation"
                  disabled={isBusy}
                  onClick={() => setIsDeleteConfirmationOpen(true)}
                  className="button-secondary border-red-500/50 text-red-200 hover:border-red-400 hover:text-white"
                >
                  Delete Vehicle
                </button>
              </div>
            ) : (
              <div
                id="delete-vehicle-confirmation"
                role="group"
                aria-labelledby="delete-vehicle-confirmation-heading"
                className="mt-3 border-l-2 border-red-500 pl-4"
              >
                <h4
                  id="delete-vehicle-confirmation-heading"
                  className="text-sm font-semibold text-white"
                >
                  Delete {vehicleName}?
                </h4>
                <p className="mt-1 text-sm text-zinc-300">
                  This will permanently delete {vehicleName}. This action
                  cannot be undone.
                </p>
                {deleteState && !deleteState.success && (
                  <p
                    role="alert"
                    className="state-message mt-3"
                    data-tone="error"
                  >
                    {deleteState.error}
                  </p>
                )}
                <form
                  action={deleteFormAction}
                  onSubmit={() => onBeforeDelete?.()}
                  className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"
                >
                  <input type="hidden" name="vehicleId" value={vehicle.id} />
                  <button
                    type="button"
                    onClick={() => setIsDeleteConfirmationOpen(false)}
                    disabled={isDeleting}
                    className="button-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isBusy}
                    className="rounded-md bg-red-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isDeleting ? "Deleting..." : "Confirm Delete"}
                  </button>
                </form>
              </div>
            )}
          </section>
        )}
      </section>
    </div>
  );
}
