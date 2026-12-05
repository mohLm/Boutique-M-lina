"use client";

import { useCallback, useRef, useState } from "react";
import { uploadProductImage } from "@/lib/image";

type UploadState =
  | { status: "uploading"; localUrl: string }
  | { status: "done" }
  | { status: "error"; message: string };

type Tile = { key: string; url?: string } & UploadState;

interface Props {
  value: string[]; // current public URLs (first = main image)
  onChange: (urls: string[]) => void;
  max?: number;
  onBusyChange?: (busy: boolean) => void;
}

/**
 * Photo upload widget for the owner: pick from gallery/camera or drag & drop.
 * Compresses → uploads to Supabase Storage → returns public URLs. No URL field.
 */
export default function ImageUploader({ value, onChange, max = 5, onBusyChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const busyCount = useRef(0);

  const setBusy = useCallback(
    (delta: number) => {
      busyCount.current = Math.max(0, busyCount.current + delta);
      onBusyChange?.(busyCount.current > 0);
    },
    [onBusyChange]
  );

  const uploadOne = useCallback(
    async (file: File) => {
      const key = crypto.randomUUID();
      const localUrl = URL.createObjectURL(file);
      setTiles((t) => [...t, { key, status: "uploading", localUrl }]);
      setBusy(1);
      try {
        const publicUrl = await uploadProductImage(file);
        setTiles((t) => t.map((tile) => (tile.key === key ? { key, url: publicUrl, status: "done" } : tile)));
        onChange([...value, publicUrl]);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Échec de l'envoi de la photo";
        setTiles((t) =>
          t.map((tile) => (tile.key === key ? { key, status: "error", message } : tile))
        );
      } finally {
        URL.revokeObjectURL(localUrl);
        setBusy(-1);
      }
    },
    [onChange, setBusy, value]
  );

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const remaining = max - value.length - tiles.filter((t) => t.status === "uploading").length;
      const list = Array.from(files).slice(0, Math.max(0, remaining));
      // Upload one after another — more reliable on mobile data
      for (const file of list) {
        await uploadOne(file);
      }
    },
    [max, tiles, uploadOne, value.length]
  );

  const removeUrl = (url: string) => {
    setConfirmDelete(null);
    onChange(value.filter((u) => u !== url));
  };

  const makeMain = (url: string) => {
    onChange([url, ...value.filter((u) => u !== url)]);
  };

  const retry = async (key: string) => {
    // The failed file is not retained; simplest retry = re-open picker
    setTiles((t) => t.filter((tile) => tile.key !== key));
    inputRef.current?.click();
  };

  const dropTile = (key: string) => {
    setTiles((t) => t.filter((tile) => tile.key !== key));
  };

  const uploading = tiles.some((t) => t.status === "uploading");
  const atMax = value.length >= max;

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={atMax || uploading}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-outline px-4 py-3 text-sm font-medium text-on-background/80 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
      >
        <span className="material-symbols-outlined">add_photo_alternate</span>
        {atMax ? `${max} photos maximum` : "Ajouter des photos"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) void handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="text-xs text-on-background/60">
        Jusqu&apos;à {max} photos. La première sera la photo principale.
      </p>

      {/* Drag & drop (desktop) */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (e.dataTransfer.files.length) void handleFiles(e.dataTransfer.files);
        }}
        className={`hidden rounded-xl border border-dashed p-2 transition-colors md:block ${
          dragOver ? "border-primary bg-primary-container/40" : "border-transparent"
        }`}
      >
        <div className="grid grid-cols-3 gap-2">
          {/* Existing (saved) photos */}
          {value.map((url, index) => (
            <div key={url} className="group relative aspect-square overflow-hidden rounded-lg border border-outline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
              {index === 0 ? (
                <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Principale
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makeMain(url)}
                  className="absolute inset-x-1 bottom-1 hidden rounded bg-background/90 px-1 py-0.5 text-[10px] font-medium group-hover:block"
                >
                  Définir comme principale
                </button>
              )}
              {confirmDelete === url ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/90 text-[11px]">
                  <span>Supprimer ?</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => removeUrl(url)} className="rounded bg-red-600 px-2 py-1 text-white">
                      Oui
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(null)} className="rounded border border-outline px-2 py-1">
                      Non
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(url)}
                  aria-label="Supprimer la photo"
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-background/90 text-sm opacity-0 transition-opacity group-hover:opacity-100"
                >
                  ×
                </button>
              )}
            </div>
          ))}

          {/* In-flight / failed uploads */}
          {tiles.map((tile) => (
            <div key={tile.key} className="relative aspect-square overflow-hidden rounded-lg border border-outline">
              {tile.status === "uploading" && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={tile.localUrl} alt="" className="h-full w-full object-cover opacity-50" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="material-symbols-outlined animate-spin text-2xl">progress_activity</span>
                  </span>
                </>
              )}
              {tile.status === "error" && (
                <div className="flex h-full flex-col items-center justify-center gap-1 bg-red-50 p-1 text-center text-[10px] text-red-700">
                  <span>Échec</span>
                  <button
                    type="button"
                    onClick={() => void retry(tile.key)}
                    className="rounded bg-red-600 px-1.5 py-0.5 text-white"
                  >
                    Réessayer
                  </button>
                  <button type="button" onClick={() => dropTile(tile.key)} className="underline">
                    Retirer
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Mobile thumbnails (outside the desktop-only drop zone) */}
      <div className="grid grid-cols-3 gap-2 md:hidden">
        {value.map((url, index) => (
          <div key={url} className="group relative aspect-square overflow-hidden rounded-lg border border-outline">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
            {index === 0 ? (
              <span className="absolute left-1 top-1 rounded bg-primary px-1.5 py-0.5 text-[10px] font-semibold text-white">
                Principale
              </span>
            ) : (
              <button
                type="button"
                onClick={() => makeMain(url)}
                className="absolute inset-x-1 bottom-1 rounded bg-background/90 px-1 py-0.5 text-[10px] font-medium"
              >
                Définir comme principale
              </button>
            )}
            {confirmDelete === url ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-background/90 text-[11px]">
                <span>Supprimer ?</span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => removeUrl(url)} className="rounded bg-red-600 px-2 py-1 text-white">
                    Oui
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(null)} className="rounded border border-outline px-2 py-1">
                    Non
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(url)}
                aria-label="Supprimer la photo"
                className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-background/90 text-base"
              >
                ×
              </button>
            )}
          </div>
        ))}
        {tiles.map((tile) => (
          <div key={tile.key} className="relative aspect-square overflow-hidden rounded-lg border border-outline">
            {tile.status === "uploading" && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={tile.localUrl} alt="" className="h-full w-full object-cover opacity-50" />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined animate-spin text-2xl">progress_activity</span>
                </span>
              </>
            )}
            {tile.status === "error" && (
              <div className="flex h-full flex-col items-center justify-center gap-1 bg-red-50 p-1 text-center text-[10px] text-red-700">
                <span>Échec</span>
                <button
                  type="button"
                  onClick={() => void retry(tile.key)}
                  className="rounded bg-red-600 px-1.5 py-0.5 text-white"
                >
                  Réessayer
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <span className="sr-only" aria-live="polite">
        {uploading ? "Envoi des photos en cours" : ""}
      </span>
    </div>
  );
}
