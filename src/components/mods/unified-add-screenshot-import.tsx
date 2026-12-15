"use client";

import {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { createWorker } from "tesseract.js";

export interface UnifiedAddScreenshotImportHandle {
  openPhotoPicker: (
    onPhotoSelected: (file: File, photoUrl: string) => void,
    onError: (message: string) => void,
  ) => void;
}

interface ScreenshotResult {
  id: string;
  fileName: string;
  text: string;
  screenshotUrl: string;
  screenshotFile: File;
}

interface UnifiedAddScreenshotImportProps {
  onExtracted: (results: ScreenshotResult[]) => void;
}

interface PhotoSelectionRequest {
  onPhotoSelected: (file: File, photoUrl: string) => void;
  onError: (message: string) => void;
}

export const UnifiedAddScreenshotImport = forwardRef<
  UnifiedAddScreenshotImportHandle,
  UnifiedAddScreenshotImportProps
>(function UnifiedAddScreenshotImport({ onExtracted }, ref) {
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

  function handleFiles(fileList: FileList | null) {
    const photoSelectionRequest = photoSelectionRequestRef.current;
    if (!fileList) {
      photoSelectionRequestRef.current = null;
      if (inputRef.current) {
        inputRef.current.multiple = true;
      }
      return;
    }

    const selected = Array.from(fileList).filter((file) =>
      ["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) &&
      file.size > 0 &&
      file.size <= 4 * 1024 * 1024,
    );

    if (photoSelectionRequest) {
      photoSelectionRequestRef.current = null;
      if (inputRef.current) {
        inputRef.current.multiple = true;
      }

      if (fileList.length === 0) {
        return;
      }

      if (selected.length === 0) {
        const message =
          "Choose a non-empty JPEG, PNG, WebP, or AVIF image up to 4 MB.";
        setError(message);
        photoSelectionRequest.onError(message);
        return;
      }

      const photoFile = selected[0];
      setError(null);
      photoSelectionRequest.onPhotoSelected(
        photoFile,
        URL.createObjectURL(photoFile),
      );
      return;
    }

    if (selected.length === 0) {
      setError("Choose a non-empty JPEG, PNG, WebP, or AVIF image up to 4 MB.");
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

      const results: ScreenshotResult[] = [];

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
    <div className="screenshot-import">
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif"
        multiple
        hidden
        onChange={(event) => handleFiles(event.target.files)}
        onCancel={cancelPhotoPicker}
      />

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
  );
});