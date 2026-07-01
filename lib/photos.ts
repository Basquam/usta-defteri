import type { ServicePhoto, ServicePhotoEntry } from "./types";

export const MAX_PHOTO_SIZE_BYTES = 3 * 1024 * 1024;

export function isServicePhoto(photo: ServicePhotoEntry): photo is ServicePhoto {
  return typeof photo !== "string" && Boolean(photo.dataUrl || photo.signedUrl || photo.storagePath);
}

export function getPhotoLabel(photo: ServicePhotoEntry, fallback: string) {
  return isServicePhoto(photo) ? photo.label : photo || fallback;
}

export function getPhotoImageSource(photo: ServicePhotoEntry) {
  return isServicePhoto(photo) ? photo.signedUrl || photo.dataUrl || "" : "";
}

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = dataUrl;
  });
}

export async function fileToCompressedDataUrl(file: File) {
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);
  const maxWidth = 1200;

  if (image.width <= maxWidth) {
    return dataUrl;
  }

  const scale = maxWidth / image.width;
  const canvas = document.createElement("canvas");
  canvas.width = maxWidth;
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  if (!context) {
    return dataUrl;
  }

  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.75);
}
