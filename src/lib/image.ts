import { supabase } from "./supabase";

const BUCKET = "product-images";
const MAX_SOURCE_BYTES = 15 * 1024 * 1024; // reject huge originals before compressing
const MAX_SIDE = 1600; // px — longest side after compression

/** Resize + convert to WebP (JPEG fallback). Runs fully in the browser. */
export async function compressImage(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("Fichier non supporté");
  if (file.size > MAX_SOURCE_BYTES) throw new Error("Image trop lourde (15 Mo max)");
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }); // fixes phone-photo rotation
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const toBlob = (type: string, q: number) =>
    new Promise<Blob | null>((res) => canvas.toBlob(res, type, q));
  return (await toBlob("image/webp", 0.82)) ?? (await toBlob("image/jpeg", 0.85))!;
}

/** Compress → upload → return the PUBLIC URL to store in `variant.images`. */
export async function uploadProductImage(file: File): Promise<string> {
  const blob = await compressImage(file);
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const path = `products/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: blob.type,
    cacheControl: "31536000",
  });
  if (error) throw new Error("Échec de l'envoi de la photo");
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Best-effort cleanup of files that are no longer used. */
export async function deleteProductImages(urls: string[]) {
  const marker = `/${BUCKET}/`;
  const paths = urls.map((u) => u.split(marker)[1]).filter(Boolean);
  if (paths.length) await supabase.storage.from(BUCKET).remove(paths);
}
