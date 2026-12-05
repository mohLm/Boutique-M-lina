"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { buildWhatsAppLink } from "@/lib/format";
import { CATEGORIES, STORE_CONFIG } from "@/lib/storeConfig";
import { useI18n } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

const GOOGLE_MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=El+Nasaem+Mall+Chlef";

const CATEGORY_COLORS = ["#5a3a2a", "#6b4a35", "#b9a58b", "#8d7a5e", "#2e2420"];

export default function HomePage() {
  const { t } = useI18n();
  const [featured, setFeatured] = useState<Product[]>([]);
  const [categoryImages, setCategoryImages] = useState<Record<string, string | null>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [featuredRes, latestRes, allRes] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .eq("featured", true)
          .order("created_at", { ascending: false })
          .limit(8),
        supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(8),
        supabase.from("products").select("id, category, variants"),
      ]);
      if (cancelled) return;

      const featuredList = featuredRes.data?.length ? featuredRes.data : (latestRes.data ?? []);
      setFeatured(featuredList);

      // First product image per category (for the category tiles)
      const images: Record<string, string | null> = {};
      for (const p of allRes.data ?? []) {
        const img = p.variants?.[0]?.images?.[0] ?? null;
        if (p.category && !images[p.category]) images[p.category] = img;
      }
      setCategoryImages(images);
      setLoading(false);
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      {/* 1. Hero — placeholder gradient until the owner supplies the shop photo */}
      <section className="relative flex min-h-[70dvh] items-center justify-center overflow-hidden bg-gradient-to-br from-[var(--cocoa)] via-[var(--ink)] to-[var(--ink)] px-6 text-center">
        <div className="relative z-10 max-w-3xl">
          <h1 className="font-display-xl text-[clamp(2.8rem,9vw,6.6rem)] font-bold tracking-[-0.01em] text-[var(--cream)]">
            {t.hero.title}
          </h1>
          <div className="gold-divider mx-auto mt-5" />
          <p className="mx-auto mt-5 max-w-[52ch] text-base text-[var(--mute)] sm:text-lg">
            {t.hero.subtitle}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#coups-de-coeur"
              className="rounded-[99px] bg-[var(--gold)] px-6 py-3 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--gold-hi)]"
            >
              {t.hero.ctaPrimary}
            </a>
            <a
              href={buildWhatsAppLink("Bonjour Boutique Mélina, je souhaite commander.")}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[99px] border border-[#6b5342] px-6 py-3 text-sm font-semibold text-[var(--cream)] transition-colors duration-200 hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              {t.hero.ctaWhatsapp}
            </a>
          </div>
        </div>
      </section>

      {/* 2. Nouveautés / Coups de cœur */}
      <section id="coups-de-coeur" className="scroll-mt-20 py-[var(--spacing-section-padding)]">
        <div className="mx-auto max-w-[var(--spacing-container-max)] px-[var(--spacing-gutter)]">
          <h2 className="font-display-xl text-[clamp(2rem,5vw,3.2rem)] font-bold tracking-[-0.01em] text-[var(--cream)]">
            {t.sections.featured}
          </h2>
          <div className="gold-divider mt-3" />
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
            {loading
              ? Array.from({ length: 8 }).map((_, i) => (
                <div key={i}>
                  <div className="aspect-[4/5] animate-pulse rounded-xl bg-surface-variant" />
                  <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-surface-variant" />
                </div>
              ))
              : featured.map((product) => (
                <div key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            {!loading && featured.length === 0 && (
              <div className="col-span-full py-8 text-center text-sm text-on-background/70">
                {t.sections.featuredEmpty}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Catégories */}
      <section id="categories" className="scroll-mt-20 pb-[var(--spacing-section-padding)]">
        <div className="mx-auto max-w-[var(--spacing-container-max)] px-[var(--spacing-gutter)]">
          <h2 className="font-display-xl text-[clamp(2rem,5vw,3.2rem)] font-bold tracking-[-0.01em] text-[var(--cream)]">
            {t.sections.categories}
          </h2>
          <div className="gold-divider mt-3" />
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {CATEGORIES.map((cat, idx) => {
              const image = categoryImages[cat.slug];
              const catColor = CATEGORY_COLORS[idx % CATEGORY_COLORS.length];
              return (
                <Link
                  key={cat.slug}
                  href={`/collections/${cat.slug}`}
                  className="group relative aspect-[4/5] overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--cocoa)] transition-colors duration-200 hover:border-[var(--gold)] sm:aspect-[4/3]"
                  style={
                    image
                      ? undefined
                      : {
                        backgroundImage: `radial-gradient(circle at 30% 20%, rgba(255,255,255,.16), transparent 55%), linear-gradient(155deg, ${catColor}, #17110e)`,
                      }
                  }
                >
                  {image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt={cat.label}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  ) : (
                    <span className="material-symbols-outlined absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl text-[var(--cream)]/30">
                      {cat.icon}
                    </span>
                  )}
                  <span
                    className="absolute inset-0"
                    style={{ background: "linear-gradient(transparent 45%, rgba(0,0,0,.55))" }}
                  />
                  <span className="absolute inset-x-0 bottom-0 p-3 text-sm font-semibold text-[var(--cream)] sm:text-base">
                    {t.categories[cat.slug] ?? cat.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Nous trouver */}
      <section id="nous-trouver" className="scroll-mt-20 border-t border-[var(--line)] bg-[var(--cocoa)]">
        <div className="mx-auto flex max-w-[var(--spacing-container-max)] flex-col items-center gap-6 px-[var(--spacing-gutter)] py-[var(--spacing-section-padding)] text-center">
          <h2 className="font-display-xl text-[clamp(2rem,5vw,3.2rem)] font-bold tracking-[-0.01em] text-[var(--cream)]">
            {t.sections.findUs}
          </h2>
          <div className="gold-divider" />
          <p className="max-w-[52ch] text-[var(--mute)]">{STORE_CONFIG.address}</p>
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[99px] bg-[var(--gold)] px-6 py-3 text-sm font-semibold text-[var(--ink)] transition-colors duration-200 hover:bg-[var(--gold-hi)]"
            >
              {t.sections.writeWhatsapp}
            </a>
            <a
              href={STORE_CONFIG.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[99px] border border-[#6b5342] px-6 py-3 text-sm font-semibold text-[var(--cream)] transition-colors duration-200 hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              {t.sections.followTiktok}
            </a>
            <a
              href={GOOGLE_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[99px] border border-[#6b5342] px-6 py-3 text-sm font-semibold text-[var(--cream)] transition-colors duration-200 hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              {t.sections.googleMaps}
            </a>
          </div>
          <p className="max-w-[52ch] text-sm text-[var(--mute)]">
            {t.sections.openHours}
          </p>
        </div>
      </section>
    </>
  );
}
