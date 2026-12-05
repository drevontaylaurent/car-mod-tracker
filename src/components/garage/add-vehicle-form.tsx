"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { uploadVehiclePhoto } from "@/actions/vehicle-media";
import { createVehicle } from "@/actions/vehicles";
import { VehicleVisual } from "@/components/garage/vehicle-visual";
import { VehicleFields } from "@/components/garage/vehicle-fields";
import type { VehicleEntryMode } from "@/components/garage/vehicle-fields";
import {
  MAX_VEHICLE_PHOTO_BYTES,
  VEHICLE_PHOTO_MIME_TYPES,
} from "@/lib/vehicle-media-constants";
import { processImageForUpload } from "@/lib/image-compression";

const photoAccept = VEHICLE_PHOTO_MIME_TYPES.join(",");

interface AddVehicleFormProps {
  mode: VehicleEntryMode;
  vin: string;
  year: string;
  make: string;
  model: string;
  trim: string;
  nickname: string;
  showVehicleDetails: boolean;
  decodeError: string;
  decodeMessage: string;
  isDecoding: boolean;
  onBack: () => void;
  onCancel: () => void;
  onSwitchMode: (mode: VehicleEntryMode) => void;
  onVinChange: (value: string) => void;
  onYearChange: (value: string) => void;
  onMakeChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onTrimChange: (value: string) => void;
  onNicknameChange: (value: string) => void;
  onDecode: () => void;
  onBusyChange: (busy: boolean) => void;
  onSuccess: (vehicleId: string, notice?: string) => void;
}

export function AddVehicleForm({
  mode,
  vin,
  year,
  make,
  model,
  trim,
  nickname,
  showVehicleDetails,
  decodeError,
  decodeMessage,
  isDecoding,
  onBack,
  onCancel,
  onSwitchMode,
  onVinChange,
  onYearChange,
  onMakeChange,
  onModelChange,
  onTrimChange,
  onNicknameChange,
  onDecode,
  onBusyChange,
  onSuccess,
}: AddVehicleFormProps) {
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [photoFileError, setPhotoFileError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    async (previousState: Awaited<ReturnType<typeof createVehicle>> | undefined, formData: FormData) => {
      try {
        const result = await createVehicle(previousState, formData);
        if (!result.success) return result;

        let notice: string | undefined;
        if (selectedPhoto) {
          setIsUploadingPhoto(true);
          const photoFormData = new FormData();
          photoFormData.set("vehicleId", result.data.id);
          photoFormData.set("photo", selectedPhoto);
          try {
            const photoResult = await uploadVehiclePhoto(undefined, photoFormData);
            notice = photoResult.success
              ? photoResult.data.notice
              : `Vehicle added, but its photo was not uploaded: ${photoResult.error} You can add a photo later from the vehicle media controls.`;
          } catch (error) {
            console.error("Vehicle photo upload failed.", error);
            notice = "Vehicle added, but its photo could not be uploaded. You can add a photo later from the vehicle media controls.";
          }
        }

        onSuccess(result.data.id, notice);
        return result;
      } catch (error) {
        console.error("Vehicle creation request failed.", error);
        return { success: false as const, error: "Could not add this vehicle. Please check your garage before trying again." };
      } finally {
        setIsUploadingPhoto(false);
        onBusyChange(false);
      }
    },
    undefined,
  );

  // Vehicle can be saved if it's valid, regardless of photo state
  const canSave = (mode === "manual" || showVehicleDetails);
  const vehicleCreated = state?.success === true;
  // Form is busy if creating vehicle or uploading/processing photo
  const busy = isPending || isUploadingPhoto || isProcessingPhoto;

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    };
  }, []);

  async function handlePhotoChange(file: File | undefined) {
    // Clean up old preview URL
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    if (!file) {
      setSelectedPhoto(null);
      setPhotoPreviewUrl(null);
      setPhotoFileError(null);
      return;
    }

    // Validate MIME type
    if (
      !VEHICLE_PHOTO_MIME_TYPES.some((mimeType) => mimeType === file.type)
    ) {
      setSelectedPhoto(null);
      setPhotoPreviewUrl(null);
      setPhotoFileError("Choose a JPEG, PNG, WebP, or AVIF vehicle photo.");
      return;
    }

    // Start processing
    onBusyChange(true);
    setIsProcessingPhoto(true);
    setPhotoFileError(null);

    try {
      // Process image: compress if needed, preserve if small enough
      const processedFile = await processImageForUpload(
        file,
        MAX_VEHICLE_PHOTO_BYTES,
      );

      // If processing resulted in a file larger than the limit, reject it
      if (processedFile.size > MAX_VEHICLE_PHOTO_BYTES) {
        setSelectedPhoto(null);
        setPhotoPreviewUrl(null);
        setPhotoFileError(
          "We couldn't prepare that photo. Choose another one, remove it, or continue without a photo.",
        );
        setIsProcessingPhoto(false);
        return;
      }

      // Successfully processed; create preview and store file
      const preview = URL.createObjectURL(processedFile);
      previewUrlRef.current = preview;
      setSelectedPhoto(processedFile);
      setPhotoPreviewUrl(preview);
      setPhotoFileError(null);
    } catch (error) {
      console.error("Photo processing error", error);
      setSelectedPhoto(null);
      setPhotoPreviewUrl(null);
      setPhotoFileError(
        "We couldn't prepare that photo. Choose another one, remove it, or continue without a photo.",
      );
    } finally {
      setIsProcessingPhoto(false);
      onBusyChange(false);
    }
  }

  function handleRemovePhoto() {
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    // Clear photo state only
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setSelectedPhoto(null);
    setPhotoPreviewUrl(null);
    setPhotoFileError(null);
  }

  function handleChangePhoto() {
    // Open file picker again to replace photo
    fileInputRef.current?.click();
  }

  return (
    <>
      <div className="add-vehicle__navigation">
        <button
          type="button"
          onClick={onBack}
          disabled={busy || vehicleCreated}
          className="button-ghost"
        >
          <span aria-hidden="true">←</span> Back to methods
        </button>
        <button
          type="button"
          onClick={() => onSwitchMode(mode === "vin" ? "manual" : "vin")}
          disabled={busy || vehicleCreated}
          className="button-ghost"
        >
          {mode === "vin" ? "Enter manually" : "Switch to VIN"}
        </button>
      </div>

      <form action={formAction} onSubmit={() => onBusyChange(true)} className="mt-5">
        <input type="hidden" name="entryMode" value={mode} />
        <VehicleFields
          mode={mode}
          showVehicleDetails={showVehicleDetails}
          vin={vin}
          year={year}
          make={make}
          model={model}
          trim={trim}
          nickname={nickname}
          decodeError={decodeError}
          decodeMessage={decodeMessage}
          isDecoding={isDecoding}
          onVinChange={onVinChange}
          onYearChange={onYearChange}
          onMakeChange={onMakeChange}
          onModelChange={onModelChange}
          onTrimChange={onTrimChange}
          onNicknameChange={onNicknameChange}
          onDecode={onDecode}
        />

        <section
          className="add-vehicle-photo"
          aria-labelledby="add-vehicle-photo-heading"
        >
          <div className="vehicle-photo-manager__heading">
            <div>
              <p className="technical-label text-accent">Optional / Media</p>
              <h3 id="add-vehicle-photo-heading">Vehicle photo</h3>
              <p id="add-vehicle-photo-format">
                JPEG, PNG, WebP, or AVIF · Up to 4 MB
              </p>
            </div>
            <span className="vehicle-photo-manager__status">
              {selectedPhoto ? "PHOTO SELECTED" : "SKIP AVAILABLE"}
            </span>
          </div>

          {photoPreviewUrl && (
            <div className="vehicle-photo-manager__preview">
              <VehicleVisual
                vehicleName={nickname.trim() || "new vehicle"}
                photoUrl={photoPreviewUrl}
              />
            </div>
          )}

          {!selectedPhoto ? (
            <>
              <label htmlFor="add-vehicle-photo-file" className="field-label">
                Choose a photo
              </label>
              <input
                ref={fileInputRef}
                id="add-vehicle-photo-file"
                name="photo"
                type="file"
                accept={photoAccept}
                disabled={busy || vehicleCreated}
                aria-describedby="add-vehicle-photo-format"
                onChange={(event) =>
                  handlePhotoChange(event.currentTarget.files?.[0])
                }
                className="field-control vehicle-photo-manager__file"
              />
            </>
          ) : (
            <div className="vehicle-photo-manager__actions">
              <button
                type="button"
                onClick={handleChangePhoto}
                disabled={busy || vehicleCreated}
                className="button-secondary"
              >
                Change photo
              </button>
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={busy || vehicleCreated}
                className="button-ghost"
              >
                Remove photo
              </button>
            </div>
          )}

          {isProcessingPhoto && (
            <p role="status" className="state-message">
              Processing photo...
            </p>
          )}
          {photoFileError && (
            <p role="alert" className="state-message" data-tone="error">
              {photoFileError}
            </p>
          )}
        </section>

        {state && !state.success && (
          <p role="alert" className="state-message mt-4" data-tone="error">
            {state.error}
          </p>
        )}
        {isUploadingPhoto && (
          <p role="status" className="state-message mt-4">
            Vehicle added. Uploading its photo...
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="button-secondary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={busy || !canSave || vehicleCreated}
            className="button-primary"
          >
            {isUploadingPhoto
              ? "Uploading photo..."
              : isPending
                ? "Adding vehicle..."
                : vehicleCreated
                  ? "Vehicle added"
                  : "Save vehicle"}
          </button>
        </div>
      </form>
    </>
  );
}
