"use client";

import { ChangeEvent, useRef, useState } from "react";
import { fileToCompressedDataUrl, getPhotoImageSource, getPhotoLabel, isServicePhoto, MAX_PHOTO_SIZE_BYTES } from "@/lib/photos";
import { getLocalStorageUsageBytes } from "@/lib/data/keys";
import { makeId } from "@/lib/storage";
import type { ServicePhoto, ServicePhotoEntry } from "@/lib/types";

type PhotoUploaderProps = {
  title: string;
  photos: ServicePhotoEntry[];
  uploadButtonLabel: string;
  emptyText?: string;
  note?: string;
  source: ServicePhoto["source"];
  labelPrefix: string;
  onAdd: (photos: ServicePhoto[]) => void;
  onFilesSelected?: (files: File[]) => Promise<void>;
  onDelete?: (photoIdOrIndex: string | number) => void;
  isUploading?: boolean;
};

export function PhotoUploader({
  title,
  photos,
  uploadButtonLabel,
  emptyText = "Fotoğraf eklenmedi.",
  note,
  source,
  labelPrefix,
  onAdd,
  onFilesSelected,
  onDelete,
  isUploading,
}: PhotoUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    setError("");
    setWarning("");

    const tooLarge = files.some((file) => file.size > MAX_PHOTO_SIZE_BYTES);
    if (tooLarge) {
      setError("Fotoğraf çok büyük. Lütfen daha küçük bir görsel seçin.");
      return;
    }

    if (onFilesSelected) {
      try {
        await onFilesSelected(files);
      } catch {
        setError("Fotoğraf yüklenirken bir sorun oluştu.");
      }
      return;
    }

    const createdAt = new Date().toISOString();
    const converted = await Promise.all(
      files.map(async (file, index) => ({
        id: makeId("photo"),
        label: `${labelPrefix} ${photos.length + index + 1}`,
        dataUrl: await fileToCompressedDataUrl(file),
        createdAt,
        source,
      }))
    );

    const newBytes = converted.reduce((total, photo) => total + (photo.dataUrl?.length ?? 0), 0);
    const projectedBytes = getLocalStorageUsageBytes() + newBytes;
    const projectedMb = projectedBytes / (1024 * 1024);

    if (projectedMb > 5) {
      setError(
        "Bu fotoğraf demo depolama limitini aşabilir. Lütfen daha küçük bir fotoğraf deneyin veya bazı fotoğrafları silin."
      );
      return;
    }

    if (projectedMb > 3) {
      setWarning(
        "Demo depolama alanı dolmaya yaklaşıyor. Çok fazla fotoğraf eklerseniz kayıt başarısız olabilir."
      );
    }

    onAdd(converted);
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold">{title}</h3>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-md border border-[var(--line)] bg-white px-3 py-2 text-xs font-bold text-[var(--accent-dark)]"
        >
          {isUploading ? "Fotoğraf yükleniyor..." : uploadButtonLabel}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFiles}
        />
      </div>
      {note ? <p className="mb-3 text-xs leading-5 text-[var(--ink-muted)]">{note}</p> : null}
      {error ? <p className="mb-3 text-sm font-bold text-[var(--danger)]">{error}</p> : null}
      {warning ? <p className="mb-3 text-sm font-bold text-[var(--warning)]">{warning}</p> : null}
      {photos.length ? (
        <div className="grid grid-cols-2 gap-3">
          {photos.map((photo, index) => {
            const label = getPhotoLabel(photo, `${labelPrefix} ${index + 1}`);
            const idOrIndex = isServicePhoto(photo) ? photo.id : index;

            return (
              <figure
                key={isServicePhoto(photo) ? photo.id : `${photo}-${index}`}
                className="overflow-hidden rounded-md border border-[var(--line)] bg-white"
              >
                <div className="flex aspect-[4/3] items-center justify-center bg-[var(--surface-muted)]">
                  {isServicePhoto(photo) && getPhotoImageSource(photo) ? (
                    <img src={getPhotoImageSource(photo)} alt={label} className="h-full w-full object-cover" />
                  ) : (
                    <span className="p-3 text-center text-xs font-bold text-[var(--ink-muted)]">
                      {label}
                    </span>
                  )}
                </div>
                <figcaption className="space-y-2 p-2">
                  <p className="text-xs font-bold text-[var(--foreground)]">{label}</p>
                  {onDelete ? (
                    <button
                      type="button"
                      onClick={() => onDelete(idOrIndex)}
                      className="w-full rounded border border-[var(--line)] px-2 py-1.5 text-xs font-bold text-[var(--danger)]"
                    >
                      Sil
                    </button>
                  ) : null}
                </figcaption>
              </figure>
            );
          })}
        </div>
      ) : (
        <p className="rounded-md border border-dashed border-[var(--line)] bg-[var(--surface-muted)] p-3 text-sm text-[var(--ink-muted)]">
          {emptyText}
        </p>
      )}
    </div>
  );
}
