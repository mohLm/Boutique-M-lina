"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { buildWhatsAppLink, formatPrice } from "@/lib/format";
import { CATEGORIES, STORE_CONFIG } from "@/lib/storeConfig";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

const INFO_ITEMS = [
  { icon: "payments", label: "Paiement à la livraison" },
  { icon: "local_shipping", label: "Livraison vers toutes les wilayas" },
  { icon: "store", label: "Retrait gratuit en boutique à Chlef" },
] as const;

export default function ProductView({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound">("loading");
  const [colorIndex, setColorIndex] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) setState("notfound");
        else {
          setProduct(data);
          setState("ready");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const variant = product?.variants?.[colorIndex];
  const size = variant?.sizes?.length ? (variant.sizes[sizeIndex] ?? "") : "";

  const categoryLabel = useMemo(
    () => CATEGORIES.find((c) => c.slug === product?.category)?.label ?? null,
    [product?.category]
  );

  if (state === "loading") {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">
          progress_activity
        </span>
      </div>
    );
  }

  if (state === "notfound" || !product || !variant) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
        <span className="material-symbols-outlined text-5xl text-on-background/30">
          search_off
        </span>
        <p className="text-lg font-medium">Produit introuvable</p>
        <Link
          href="/"
          className="rounded-full bg-primary-container px-6 py-3 text-sm font-semibold text-on-primary-container"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  const inStock = product.in_stock && variant.in_stock;
  const checkoutHref = `/checkout/${product.id}?color=${encodeURIComponent(variant.color)}${
    size ? `&size=${encodeURIComponent(size)}` : ""
  }`;
  const whatsappHref = buildWhatsAppLink(
    `Bonjour, je souhaite commander : ${product.name} (${variant.color}) — ${formatPrice(product.price)}`
  );

  return (
    <div className="mx-auto max-w-[var(--spacing-container-max)] px-[var(--spacing-gutter)] py-8 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1 text-sm text-on-background/60">
        <Link href="/" className="hover:text-primary">
          Accueil
        </Link>
        <span>/</span>
        {categoryLabel && (
          <>
            <Link href={`/collections/${product.category}`} className="hover:text-primary">
              {categoryLabel}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-on-background">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        {/* Left: gallery */}
        <div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-surface-variant">
            {variant.images[imageIndex] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={variant.images[imageIndex]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <span className="material-symbols-outlined text-5xl text-on-background/30">
                  image
                </span>
              </div>
            )}
          </div>
          {variant.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto snap-x snap-mandatory">
              {variant.images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  className={`h-16 w-16 shrink-0 snap-start overflow-hidden rounded-lg border-2 transition-colors ${
                    i === imageIndex ? "border-primary" : "border-transparent"
                  }`}
                  aria-label={`Photo ${i + 1}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: details */}
        <div>
          {product.badge && (
            <span className="mb-3 inline-block rounded-full bg-primary-container px-3 py-1 text-xs font-semibold text-on-primary-container">
              {product.badge === "new"
                ? "Nouveau"
                : product.badge === "promo"
                  ? "Promo"
                  : "Meilleure vente"}
            </span>
          )}
          <h1 className="font-display-xl text-3xl font-bold leading-tight">{product.name}</h1>
          <p className="mt-3 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-primary">{formatPrice(product.price)}</span>
            {product.old_price ? (
              <span className="text-lg text-on-background/50 line-through">
                {formatPrice(product.old_price)}
              </span>
            ) : null}
          </p>
          {product.description && (
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-on-background/70">
              {product.description}
            </p>
          )}

          {/* Color selector */}
          <div className="mt-6">
            <p className="text-sm font-semibold">
              Couleur : <span className="font-normal text-on-background/70">{variant.color}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.variants.map((v, i) => (
                <button
                  key={`${v.color}-${i}`}
                  type="button"
                  onClick={() => {
                    setColorIndex(i);
                    setSizeIndex(0);
                    setImageIndex(0);
                  }}
                  aria-label={v.color}
                  className={`h-11 w-11 rounded-full border-2 transition-all ${
                    i === colorIndex
                      ? "scale-110 border-primary"
                      : "border-outline hover:border-on-background/40"
                  }`}
                  style={{ backgroundColor: v.hex }}
                />
              ))}
            </div>
          </div>

          {/* Size selector */}
          <div className="mt-5">
            {variant.sizes.length > 0 ? (
              <>
                <p className="text-sm font-semibold">
                  Taille : <span className="font-normal text-on-background/70">{size}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variant.sizes.map((s, i) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSizeIndex(i)}
                      className={`rounded-full border px-5 py-2.5 text-sm transition-colors min-h-[44px] ${
                        i === sizeIndex
                          ? "border-primary bg-primary-container text-on-primary-container"
                          : "border-outline hover:border-primary"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <span className="inline-block rounded-full border border-outline px-4 py-2 text-xs text-on-background/70 min-h-[44px] flex items-center">
                Taille unique
              </span>
            )}
          </div>

          {/* CTAs */}
          <div className="mt-7 flex flex-col gap-3">
            {inStock ? (
              <>
                <Link
                  href={checkoutHref}
                  className="rounded-full bg-primary-container px-6 py-3.5 text-center text-sm font-semibold text-on-primary-container transition-transform hover:scale-[1.02]"
                >
                  Commander maintenant
                </Link>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-outline px-6 py-3.5 text-center text-sm font-semibold transition-colors hover:border-primary hover:text-primary"
                >
                  Commander via WhatsApp
                </a>
              </>
            ) : (
              <span className="rounded-full bg-surface-variant px-6 py-3.5 text-center text-sm font-semibold text-on-background/60">
                Rupture de stock
              </span>
            )}
            {product.tiktok_url && (
              <a
                href={product.tiktok_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                Voir la vidéo sur TikTok
              </a>
            )}
          </div>

          {/* Info box */}
          <div className="mt-7 space-y-2 rounded-xl border border-outline/60 bg-surface-container-low p-4">
            {INFO_ITEMS.map((item) => (
              <div key={item.icon} className="flex items-center gap-3 text-sm text-on-background/70">
                <span className="material-symbols-outlined text-base text-primary">
                  {item.icon}
                </span>
                {item.label}
              </div>
            ))}
          </div>

          <p className="mt-4 text-xs text-on-background/50">
            Boutique : {STORE_CONFIG.address} · WhatsApp {STORE_CONFIG.whatsappDisplay}
          </p>
        </div>
      </div>
    </div>
  );
}
