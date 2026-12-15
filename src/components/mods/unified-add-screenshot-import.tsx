"use client";

import {
  forwardRef,
  useCallback,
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
}

export interface UnifiedAddScreenshotResult {
  id: string;
  fileName: string;
  text: string;
  screenshotUrl: string;
  screenshotFile: File;
}

interface UnifiedAddScreenshotImportProps {
  active: boolean;
  onExtracted: (results: UnifiedAddScreenshotResult[]) => void;
  onReturnToEntry: () => void;
}

interface PhotoSelectionRequest {
  onPhotoSelected: (file: File, photoUrl: string) => void;
  onError: (message: string) => void;
}

export const UnifiedAddScreenshotImport = forwardRef<
  UnifiedAddScreenshotImportHandle,
  UnifiedAddScreenshotImportProps
>(function UnifiedAddScreenshotImport(
  { active, onExtracted, onReturnToEntry },
  ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const photoSelectionRequestRef =
    useRef<PhotoSelectionRequest | null>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState<string | null>(null);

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
      setError(null);
      input.multiple = false;
      input.value = "";
      input.click();
    },
    [],
  );

  useImperativeHandle(ref, () => ({ openPhotoPicker }), [openPhotoPicker]);

  function chooseFiles() {
    const input = inputRef.current;
    if (!input) {
      return;
    }

    photoSelectionRequestRef.current = null;
    input.multiple = true;
    input.value = "";
    input.click();
  }

  async function handleFiles(fileList: FileList | null) {
    const photoSelectionRequest = photoSelectionRequestRef.current;
    if (!fileList) {
      photoSelectionRequestRef.current = null;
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
        const message =
          "Choose a non-empty JPEG, PNG, WebP, or AVIF image.";
        setError(message);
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
        setError(message);
        photoSelectionRequest.onError(message);
        return;
      }

      setError(null);
      photoSelectionRequest.onPhotoSelected(
        photoFile,
        URL.createObjectURL(photoFile),
      );
      return;
    }

    const selected = files.filter(
      (file) =>
        isSupportedImage(file) &&
        file.size > 0 &&
        file.size <= MAX_VEHICLE_PHOTO_BYTES,
    );

    if (selected.length === 0) {
      setError(
        "Choose a non-empty JPEG, PNG, WebP, or AVIF screenshot up to 4 MB.",
      );
      setFiles([]);
      return;
    }

    setFiles(selected);
    setError(null);
  }

  function cancelPhotoPicker() {
    photoSelectionRequestRef.current = null;
    if (inputRef.current) {
      inputRef.current.multiple = true;
    }
  }

  async function readScreenshots() {
    if (files.length === 0 || isReading) {
      return;
    }

    setIsReading(true);
    setError(null);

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
    } catch (caught) {
      console.error("Screenshot OCR failed.", caught);

      setError(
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
    <div
      className={
        active
          ? "unified-add__import-screen"
          : "screenshot-import__picker-host"
      }
      aria-hidden={!active}
    >
      <input
        ref={inputRef}
        type="file"
        className="screenshot-import__input"
        accept={VEHICLE_PHOTO_MIME_TYPES.join(",")}
        multiple
        tabIndex={active ? undefined : -1}
        onChange={(event) => {
          void handleFiles(event.currentTarget.files);
        }}
        onCancel={cancelPhotoPicker}
      />

      {active && (
        <>
          <button
            type="button"
            className="unified-add__return"
            onClick={onReturnToEntry}
          >
            ← Back to Modification
          </button>

          <section className="unified-add__import">
            <p className="technical-label text-accent">
              IMPORT SCREENSHOTS
            </p>

            <div className="screenshot-import">
              <button
                type="button"
                className="unified-add__upload"
                disabled={isReading}
                onClick={chooseFiles}
              >
                <span
                  className="unified-add__upload-icon"
                  aria-hidden="true"
                >
                  ▧
                </span>

                <span>
                  <strong>
                    {files.length > 0
                      ? `${files.length} ${
                          files.length === 1 ? "Screenshot" : "Screenshots"
                        } Selected`
                      : "Upload Screenshots"}
                  </strong>

                  <small>
                    Receipts, orders, or product pages
                  </small>
                </span>
              </button>

              {files.length > 0 && (
                <div className="screenshot-import__files">
                  {files.map((file) => (
                    <span key={`${file.name}-${file.lastModified}`}>
                      {file.name}
                    </span>
                  ))}
                </div>
              )}

              {files.length > 0 && (
                <button
                  type="button"
                  className="button-primary screenshot-import__scan"
                  disabled={isReading}
                  onClick={readScreenshots}
                >
                  {isReading
                    ? "Reading Screenshots..."
                    : `Read ${
                        files.length === 1
                          ? "Screenshot"
                          : `${files.length} Screenshots`
                      }`}
                </button>
              )}

              {progress && (
                <p
                  className="screenshot-import__progress"
                  aria-live="polite"
                >
                  {progress}
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="state-message"
                  data-tone="error"
                >
                  {error}
                </p>
              )}
            </div>

            <p className="unified-add__helper">
              Extracted information will open as editable drafts before anything is added to the build.
            </p>
          </section>
        </>
      )}
    </div>
  );
});