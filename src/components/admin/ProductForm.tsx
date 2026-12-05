"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import ImageUploader from "@/components/ImageUploader";
import { deleteProductImages } from "@/lib/image";
import { CATEGORIES, type CategorySlug } from "@/lib/storeConfig";
import { supabase } from "@/lib/supabase";
import type { Product, Variant } from "@/lib/types";

const BADGE_OPTIONS = [
  { value: "", label: "Aucun badge" },
  { value: "new", label: "Nouveau" },
  { value: "promo", label: "Promo" },
  { value: "bestseller", label: "Meilleure vente" },
] as const;

const PRESET_SIZES = ["S", "M", "L", "XL"];

function emptyVariant(index: number): Variant {
  return {
    color: `Couleur ${index + 1}`,
    hex: "#cccccc",
    images: [],
    sizes: [],
    in_stock: true,
  };
}

interface Props {
  mode: "new" | "edit";
  product?: Product; // required when mode === "edit"
}

export default function ProductForm({ mode, product }: Props) {
  const router = useRouter();

  const [name, setName] = useState(product?.name ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [oldPrice, setOldPrice] = useState(product?.old_price?.toString() ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [category, setCategory] = useState<CategorySlug>(
    product?.category ?? CATEGORIES[0].slug
  );
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [tiktokUrl, setTiktokUrl] = useState(product?.tiktok_url ?? "");
  const [variants, setVariants] = useState<Variant[]>(
    product?.variants?.length ? product.variants.map((v) => ({ ...v })) : [emptyVariant(0)]
  );

  const [busyUploaders, setBusyUploaders] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const initialImages = useMemo(
    () =>
      mode === "edit"
        ? new Set((product?.variants ?? []).flatMap((v) => v.images ?? []))
        : new Set<string>(),
    [mode, product]
  );

  function patchVariant(i: number, patch: Partial<Variant>) {
    setVariants((list) => list.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));
  }

  function toggleSize(i: number, size: string) {
    const v = variants[i];
    const sizes = v.sizes.includes(size)
      ? v.sizes.filter((s) => s !== size)
      : [...v.sizes, size];
    patchVariant(i, { sizes });
  }

  async function submit() {
    setError(null);
    if (name.trim() === "") return setError("Le nom est requis.");
    const priceNum = Number(price.replace(",", "."));
    if (!Number.isFinite(priceNum) || priceNum <= 0)
      return setError("Le prix doit être un nombre supérieur à 0.");
    if (variants.length === 0) return setError("Ajoutez au moins une variante.");
    if (variants.some((v) => v.images.length === 0))
      return setError("Chaque couleur doit avoir au moins une photo.");
    const oldNum = oldPrice.trim() === "" ? null : Number(oldPrice.replace(",", "."));
    if (oldPrice.trim() !== "" && (!Number.isFinite(oldNum) || oldNum! <= 0))
      return setError("L'ancien prix doit être un nombre valide.");

    setSaving(true);
    try {
      const in_stock = variants.some((v) => v.in_stock);
      const data = {
        name: name.trim(),
        price: priceNum,
        old_price: oldNum,
        description: description.trim(),
        category,
        in_stock,
        featured,
        badge: badge === "" ? null : badge,
        tiktok_url: tiktokUrl.trim() === "" ? null : tiktokUrl.trim(),
        variants,
      };

      if (mode === "new") {
        const { error: insertError } = await supabase.from("products").insert(data);
        if (insertError) throw insertError;
      } else {
        const { error: updateError } = await supabase
          .from("products")
          .update({ ...data, updated_at: new Date().toISOString() })
          .eq("id", product!.id);
        if (updateError) throw updateError;
        // Best-effort cleanup of photos removed during editing
        const current = new Set(variants.flatMap((v) => v.images));
        const removed = [...initialImages].filter((url) => !current.has(url));
        if (removed.length) await deleteProductImages(removed);
      }
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "La sauvegarde a échoué.");
      setSaving(false);
    }
  }

  const disabled = saving || busyUploaders > 0;

  return (
    <div className="space-y-6">
      {/* General info */}
      <section className="space-y-4 rounded-2xl border border-outline/60 bg-background p-4 md:p-5">
        <h2 className="text-sm font-bold uppercase text-on-background/60">Informations générales</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="p-name" className="mb-1.5 block text-sm font-semibold">
              Nom du produit *
            </label>
            <input
              id="p-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="p-price" className="mb-1.5 block text-sm font-semibold">
              Prix (DA) *
            </label>
            <input
              id="p-price"
              type="number"
              inputMode="decimal"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="p-old" className="mb-1.5 block text-sm font-semibold">
              Ancien prix (optionnel)
            </label>
            <input
              id="p-old"
              type="number"
              inputMode="decimal"
              min={1}
              value={oldPrice}
              onChange={(e) => setOldPrice(e.target.value)}
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none focus:border-primary"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="p-desc" className="mb-1.5 block text-sm font-semibold">
              Description
            </label>
            <textarea
              id="p-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="p-cat" className="mb-1.5 block text-sm font-semibold">
              Catégorie *
            </label>
            <select
              id="p-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategorySlug)}
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none focus:border-primary"
            >
              {CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="p-badge" className="mb-1.5 block text-sm font-semibold">
              Badge
            </label>
            <select
              id="p-badge"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none focus:border-primary"
            >
              {BADGE_OPTIONS.map((b) => (
                <option key={b.value} value={b.value}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-5 w-5 accent-[var(--color-primary,#5b7cfa)]"
            />
            Produit vedette
          </label>

          <div>
            <label htmlFor="p-tiktok" className="mb-1.5 block text-sm font-semibold">
              Lien vidéo TikTok (optionnel)
            </label>
            <input
              id="p-tiktok"
              type="url"
              value={tiktokUrl}
              onChange={(e) => setTiktokUrl(e.target.value)}
              placeholder="https://www.tiktok.com/@…"
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none focus:border-primary"
            />
          </div>
        </div>
      </section>

      {/* Variants */}
      <section className="space-y-4 rounded-2xl border border-outline/60 bg-background p-4 md:p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase text-on-background/60">
            Couleurs & photos
          </h2>
          <button
            type="button"
            onClick={() => setVariants((list) => [...list, emptyVariant(list.length)])}
            className="flex items-center gap-1 rounded-full border border-outline px-3 py-1.5 text-xs font-semibold hover:border-primary hover:text-primary"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            Ajouter une couleur
          </button>
        </div>

        {variants.map((v, i) => (
          <div key={i} className="space-y-4 rounded-xl border border-outline/60 p-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-40 flex-1">
                <label className="mb-1.5 block text-sm font-semibold">
                  Nom de la couleur {i + 1}
                </label>
                <input
                  type="text"
                  value={v.color}
                  onChange={(e) => patchVariant(i, { color: e.target.value })}
                  className="w-full rounded-xl border border-outline bg-background px-4 py-2.5 text-base outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Pastille</label>
                <input
                  type="color"
                  value={v.hex}
                  onChange={(e) => patchVariant(i, { hex: e.target.value })}
                  className="h-10 w-16 cursor-pointer rounded-lg border border-outline bg-background p-1"
                />
              </div>
              <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-outline px-3 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={v.in_stock}
                  onChange={(e) => patchVariant(i, { in_stock: e.target.checked })}
                  className="h-4 w-4 accent-[var(--color-primary,#5b7cfa)]"
                />
                En stock
              </label>
              {variants.length > 1 && (
                <button
                  type="button"
                  onClick={() => setVariants((list) => list.filter((_, idx) => idx !== i))}
                  aria-label="Retirer cette couleur"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-red-600 hover:bg-red-50"
                >
                  <span className="material-symbols-outlined">delete</span>
                </button>
              )}
            </div>

            {/* Photos */}
            <div>
              <p className="mb-1.5 text-sm font-semibold">Photos *</p>
              <ImageUploader
                value={v.images}
                onChange={(urls) => patchVariant(i, { images: urls })}
                max={5}
                onBusyChange={(busy) =>
                  setBusyUploaders((n) => Math.max(0, n + (busy ? 1 : -1)))
                }
              />
            </div>

            {/* Sizes */}
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={v.sizes.length === 0}
                  onChange={(e) =>
                    patchVariant(i, { sizes: e.target.checked ? [] : ["S"] })
                  }
                  className="h-4 w-4 accent-[var(--color-primary,#5b7cfa)]"
                />
                Taille unique
              </label>
              {v.sizes.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {PRESET_SIZES.map((s) => {
                    const on = v.sizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSize(i, s)}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          on
                            ? "border-primary bg-primary-container text-on-primary-container"
                            : "border-outline text-on-background/70"
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                    <input
                      type="text"
                      placeholder="Taille perso. (ex : 56 cm)"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          const input = e.currentTarget;
                          const val = input.value.trim();
                          if (val && !v.sizes.includes(val)) {
                            patchVariant(i, { sizes: [...v.sizes, val] });
                            input.value = "";
                          }
                        }
                      }}
                      className="w-44 rounded-full border border-outline px-3 py-1.5 text-base outline-none focus:border-primary"
                    />
                  {v.sizes
                    .filter((s) => !PRESET_SIZES.includes(s))
                    .map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSize(i, s)}
                        title="Cliquer pour retirer"
                        className="rounded-full border border-primary bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container"
                      >
                        {s} ×
                      </button>
                    ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </section>

      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex gap-3 pb-4">
        <button
          type="button"
          onClick={() => void submit()}
          disabled={disabled}
          className="flex-1 rounded-full bg-primary-container px-6 py-3.5 text-sm font-semibold text-on-primary-container transition-transform hover:scale-[1.01] disabled:opacity-60 md:max-w-xs"
        >
          {saving
            ? "Enregistrement…"
            : busyUploaders > 0
              ? "Envoi des photos…"
              : mode === "new"
                ? "Créer le produit"
                : "Enregistrer les modifications"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          disabled={saving}
          className="rounded-full border border-outline px-6 py-3.5 text-sm font-semibold hover:bg-surface-variant disabled:opacity-60"
        >
          Annuler
        </button>
      </div>
    </div>
  );
}
