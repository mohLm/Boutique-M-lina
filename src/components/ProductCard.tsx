"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { useI18n } from "@/lib/i18n";
import type { Product } from "@/lib/types";

const BADGE_LABELS: Record<string, string> = {
  new: "Nouveau",
  promo: "Promo",
  bestseller: "Meilleure vente",
};

/** First image of the first variant — the product's main photo. */
export function mainImage(product: Product): string | null {
  return product.variants?.[0]?.images?.[0] ?? null;
}

const PLACEHOLDER_COLORS = ["#5a3a2a", "#6b4a35", "#b9a58b", "#8d7a5e", "#2e2420"];

function placeholderColor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return PLACEHOLDER_COLORS[Math.abs(hash) % PLACEHOLDER_COLORS.length];
}

export default function ProductCard({ product }: { product: Product }) {
  const { t } = useI18n();
  const image = mainImage(product);
  const bgColor = placeholderColor(product.id);

  return (
    <Link
      href={`/product/${product.id}`}
      className="group block overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--cocoa)] transition-colors duration-200 hover:border-[var(--gold)]"
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-[var(--cocoa)]">
        {image ? (
          // Plain <img> — works with any public URL (Supabase storage) without config
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <div
            className="relative flex h-full w-full items-center justify-center"
            style={{
              backgroundImage: `radial-gradient(circle at 30% 20%, rgba(255,255,255,.16), transparent 55%), linear-gradient(155deg, ${bgColor}, #17110e)`,
            }}
          >
            <span className="material-symbols-outlined text-5xl text-[var(--cream)]/30">
              image
            </span>
          </div>
        )}
        {product.badge && (
          <span className="absolute left-2 top-2 rounded-[99px] bg-[var(--gold)] px-2.5 py-1 text-xs font-semibold text-[var(--ink)]">
            {BADGE_LABELS[product.badge] ?? product.badge}
          </span>
        )}
        {!product.in_stock && (
          <span className="absolute inset-0 flex items-center justify-center bg-[var(--ink)]/70 text-sm font-semibold text-[var(--cream)]">
            Rupture de stock
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 bg-[var(--gold)] py-2 text-center text-sm font-medium text-[var(--ink)] md:translate-y-full md:transition-transform md:duration-200 md:group-hover:translate-y-0">
          Voir le produit
        </span>
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 text-sm font-medium text-[var(--cream)]">{product.name}</h3>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="font-semibold text-[var(--gold)]">{formatPrice(product.price)}</span>
          {product.old_price ? (
            <span className="text-xs text-[var(--mute)] line-through">
              {formatPrice(product.old_price)}
            </span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
