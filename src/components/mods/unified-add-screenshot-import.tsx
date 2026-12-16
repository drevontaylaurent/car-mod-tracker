"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { createWorker } from "tesseract.js";
import {
  MAX_VEHICLE_PHOTO_BYTES,
  VEHICLE_PHOTO_MIME_TYPES,
} from "@/lib/vehicle-media-constants";
import { processImageForUpload } from "@/lib/image-compression";

export interface UnifiedAddScreenshotImportHandle {
  openPhotoPicker: (
    onPhotoSelected: (file: File, photoUrl: string) => void,
    onError: (message: string) => void,
  ) => void;
  openScreenshotPicker: (onError: (message: string) => void) => void;
}

export interface UnifiedAddScreenshotResult {
  id: string;
  fileName: string;
  text: string;
  screenshotUrl: string;
  screenshotFile: File;
}

interface UnifiedAddScreenshotImportProps {
  onError: (message: string) => void;
  onExtracted: (results: UnifiedAddScreenshotResult[]) => void;
}

interface PhotoSelectionRequest {
  onPhotoSelected: (file: File, photoUrl: string) => void;
  onError: (message: string) => void;
}

export const UnifiedAddScreenshotImport = forwardRef<
  UnifiedAddScreenshotImportHandle,
  UnifiedAddScreenshotImportProps
>(function UnifiedAddScreenshotImport(
  { onError, onExtracted },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const photoSelectionRequestRef =
    useRef<PhotoSelectionRequest | null>(null);
  const screenshotSelectionErrorRef =
    useRef<((message: string) => void) | null>(null);

  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState("");

  const openPhotoPicker = useCallback(
    (
      onPhotoSelected: PhotoSelectionRequest["onPhotoSelected"],
      onError: PhotoSelectionRequest["onError"],
    ) => {
      const input = inputRef.current;
      if (!input) {
        onError("The photo picker is unavailable. Please try again.");
        return;
      }

      photoSelectionRequestRef.current = {
        onPhotoSelected,
        onError,
      };
      screenshotSelectionErrorRef.current = null;
      input.multiple = false;
      input.value = "";
      input.click();
    },
    [],
  );

  const openScreenshotPicker = useCallback(
    (onSelectionError: (message: string) => void) => {
      if (isReading) {
        onSelectionError("Wait for the current screenshot to finish reading.");
        return;
      }

      const input = inputRef.current;
      if (!input) {
        onSelectionError("The screenshot picker is unavailable. Please try again.");
        return;
      }

      photoSelectionRequestRef.current = null;
      screenshotSelectionErrorRef.current = onSelectionError;
      input.multiple = true;
      input.value = "";
      input.click();
    },
    [isReading],
  );

  useImperativeHandle(
    ref,
    () => ({ openPhotoPicker, openScreenshotPicker }),
    [openPhotoPicker, openScreenshotPicker],
  );

  useEffect(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }

    const handleCancel = () => {
      photoSelectionRequestRef.current = null;
      screenshotSelectionErrorRef.current = null;
      input.multiple = true;
    };

    input.addEventListener("cancel", handleCancel);
    return () => input.removeEventListener("cancel", handleCancel);
  }, []);

  async function handleFiles(fileList: FileList | null) {
    const photoSelectionRequest = photoSelectionRequestRef.current;
    if (!fileList) {
      photoSelectionRequestRef.current = null;
      screenshotSelectionErrorRef.current = null;
      if (inputRef.current) {
        inputRef.current.multiple = true;
      }
      return;
    }

    const files = Array.from(fileList);
    const isSupportedImage = (file: File) =>
      VEHICLE_PHOTO_MIME_TYPES.some(
        (mimeType) => mimeType === file.type.toLowerCase(),
      );

    const screenshotSelectionError = screenshotSelectionErrorRef.current;
    if (screenshotSelectionError) {
      screenshotSelectionErrorRef.current = null;
      if (files.length === 0) {
        return;
      }

      const selectedScreenshots = files.filter(
        (file) =>
          isSupportedImage(file) &&
          file.size > 0 &&
          file.size <= MAX_VEHICLE_PHOTO_BYTES,
      );
      if (selectedScreenshots.length === 0) {
        screenshotSelectionError(
          "Choose a non-empty JPEG, PNG, WebP, or AVIF screenshot up to 4 MB.",
        );
        return;
      }

      await readScreenshots(
        selectedScreenshots,
        screenshotSelectionError,
      );
      return;
    }

    if (photoSelectionRequest) {
      photoSelectionRequestRef.current = null;
      if (inputRef.current) {
        inputRef.current.multiple = true;
      }

      if (files.length === 0) {
        return;
      }

      const selectedPhoto = files.find(
        (file) => isSupportedImage(file) && file.size > 0,
      );
      if (!selectedPhoto) {
        const message = "Choose a non-empty JPEG, PNG, WebP, or AVIF image.";
        photoSelectionRequest.onError(message);
        return;
      }

      const photoFile = await processImageForUpload(
        selectedPhoto,
        MAX_VEHICLE_PHOTO_BYTES,
      );
      if (photoFile.size > MAX_VEHICLE_PHOTO_BYTES) {
        const message =
          "This photo is larger than 4 MB and could not be compressed. Choose a smaller image.";
        photoSelectionRequest.onError(message);
        return;
      }

      photoSelectionRequest.onPhotoSelected(
        photoFile,
        URL.createObjectURL(photoFile),
      );
      return;
    }

    onError("Choose a screenshot from the Screenshot button.");
  }

  async function readScreenshots(
    files: File[],
    onSelectionError: (message: string) => void,
  ) {
    if (files.length === 0 || isReading) {
      return;
    }

    setIsReading(true);

    let worker: Awaited<ReturnType<typeof createWorker>> | null = null;

    try {
      setProgress("Starting screenshot reader...");

      worker = await createWorker("eng");

      const results: UnifiedAddScreenshotResult[] = [];

      for (let index = 0; index < files.length; index += 1) {
        const file = files[index];

        setProgress(
          `Reading screenshot ${index + 1} of ${files.length}...`,
        );

        const result = await worker.recognize(file);

        results.push({
          id: crypto.randomUUID(),
          fileName: file.name,
          text: result.data.text.trim(),
          screenshotUrl:
            URL.createObjectURL(file),
          screenshotFile: file,
        });
      }

      setProgress(
        `${results.length} ${
          results.length === 1 ? "screenshot" : "screenshots"
        } read.`,
      );

      onExtracted(results);
      setProgress("");
    } catch (caught) {
      console.error("Screenshot OCR failed.", caught);
      onSelectionError(
        "Could not read these screenshots. Try a clear screenshot with visible product text.",
      );

      setProgress("");
    } finally {
      if (worker) {
        await worker.terminate();
      }

      setIsReading(false);
    }
  }

  return (
    <>
      <div
        className="screenshot-import__picker-host"
        aria-hidden="true"
      >
        <input
          ref={inputRef}
          type="file"
          className="screenshot-import__input"
          accept="image/*"
          multiple
          tabIndex={-1}
          onChange={(event) => {
            void handleFiles(event.currentTarget.files);
          }}
        />
      </div>

      {progress && (
        <p
          className="screenshot-import__progress"
          role="status"
          aria-live="polite"
        >
          {progress}
        </p>
      )}
    </>
  );
});