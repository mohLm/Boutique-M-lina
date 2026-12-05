"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, STORE_CONFIG } from "@/lib/storeConfig";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

export default function CategoryView({
  category,
  label,
}: {
  category: string;
  label: string;
}) {
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("products")
      .select("*")
      .eq("category", category)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (!cancelled) setProducts(data ?? []);
      });
    return () => {
      cancelled = true;
    };
  }, [category]);

  return (
    <div className="mx-auto max-w-[var(--spacing-container-max)] px-[var(--spacing-gutter)] py-10 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <h1 className="font-display-xl text-3xl font-bold">{label}</h1>

      {/* Category chips */}
      <div className="mt-5 flex snap-x gap-2 overflow-x-auto pb-2">
        <Link
          href="/"
          className="shrink-0 rounded-full border border-outline px-4 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary"
        >
          Tout
        </Link>
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.slug}
            href={`/collections/${cat.slug}`}
            className={`shrink-0 snap-start rounded-full border px-4 py-1.5 text-sm transition-colors ${
              cat.slug === category
                ? "border-primary bg-primary-container text-on-primary-container"
                : "border-outline hover:border-primary hover:text-primary"
            }`}
          >
            {cat.label}
          </Link>
        ))}
      </div>

      {products === null ? (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[4/5] animate-pulse rounded-xl bg-surface-variant" />
              <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-surface-variant" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <span className="material-symbols-outlined text-5xl text-on-background/30">
            deployed_code
          </span>
          <p className="text-lg font-medium">Nouveautés bientôt disponibles — suivez-nous sur TikTok !</p>
          <a
            href={STORE_CONFIG.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-primary-container px-6 py-3 text-sm font-semibold text-on-primary-container transition-transform hover:scale-105"
          >
            Voir @{STORE_CONFIG.tiktokHandle}
          </a>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
