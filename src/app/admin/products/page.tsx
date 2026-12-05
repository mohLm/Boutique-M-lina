"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES } from "@/lib/storeConfig";
import { formatPrice } from "@/lib/format";
import { deleteProductImages } from "@/lib/image";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

const BADGE_LABELS: Record<string, string> = {
  new: "Nouveau",
  promo: "Promo",
  bestseller: "Meilleure vente",
};

function mainImage(p: Product): string | null {
  return p.variants?.[0]?.images?.[0] ?? null;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setProducts([]);
          return;
        }
        setProducts((data as Product[]) ?? []);
      });
  }, []);

  const filtered = useMemo(() => {
    if (!products) return [];
    return products.filter(
      (p) =>
        (category === "" || p.category === category) &&
        (search.trim() === "" || p.name.toLowerCase().includes(search.trim().toLowerCase()))
    );
  }, [products, category, search]);

  async function toggleFeatured(p: Product) {
    const featured = !p.featured;
    setProducts((list) =>
      (list ?? []).map((x) => (x.id === p.id ? { ...x, featured } : x))
    );
    await supabase.from("products").update({ featured }).eq("id", p.id);
  }

  async function remove(p: Product) {
    if (!window.confirm("Supprimer ce produit ?")) return;
    setBusy(true);
    try {
      const urls = (p.variants ?? []).flatMap((v) => v.images ?? []);
      await deleteProductImages(urls);
      const { error } = await supabase.from("products").delete().eq("id", p.id);
      if (error) throw error;
      setProducts((list) => (list ?? []).filter((x) => x.id !== p.id));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold md:text-2xl">Gestion des produits</h1>
        <Link
          href="/admin/products/new"
          className="flex items-center gap-2 rounded-full bg-primary-container px-4 py-2.5 text-sm font-semibold text-on-primary-container transition-transform hover:scale-[1.02]"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Ajouter un produit
        </Link>
      </div>

      <div className="flex flex-col gap-3 md:flex-row">
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-outline bg-background px-4 py-3 text-sm outline-none focus:border-primary md:w-64"
        >
          <option value="">Toutes les catégories</option>
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un produit…"
          className="rounded-xl border border-outline bg-background px-4 py-3 text-sm outline-none focus:border-primary md:max-w-xs"
        />
      </div>

      {products === null ? (
        <div className="flex justify-center py-16">
          <span className="material-symbols-outlined animate-spin text-3xl text-primary">
            progress_activity
          </span>
        </div>
      ) : filtered.length === 0 ? (
        <p className="rounded-2xl border border-outline/60 bg-background py-16 text-center text-on-background/60">
          {products.length === 0
            ? "Aucun produit pour le moment"
            : "Aucun produit ne correspond à la recherche"}
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-outline/60 bg-background">
          {/* Desktop table */}
          <table className="hidden w-full text-left text-sm md:table">
            <thead className="border-b border-outline/60 bg-surface-container-low text-xs uppercase text-on-background/60">
              <tr>
                <th className="px-4 py-3">Image</th>
                <th className="px-4 py-3">Nom</th>
                <th className="px-4 py-3">Catégorie</th>
                <th className="px-4 py-3">Prix</th>
                <th className="px-4 py-3">Vedette</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline/40">
              {filtered.map((p) => {
                const img = mainImage(p);
                return (
                  <tr key={p.id} className="align-middle">
                    <td className="px-4 py-3">
                      {img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={img}
                          alt={p.name}
                          className="h-12 w-10 rounded-md border border-outline object-cover"
                        />
                      ) : (
                        <span className="flex h-12 w-10 items-center justify-center rounded-md bg-surface-variant text-on-background/40">
                          <span className="material-symbols-outlined">image</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {p.name}
                      {p.badge && (
                        <span className="ml-2 rounded bg-primary-container px-1.5 py-0.5 text-[10px] text-on-primary-container">
                          {BADGE_LABELS[p.badge]}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-on-background/70">
                      {CATEGORIES.find((c) => c.slug === p.category)?.label ?? p.category}
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatPrice(p.price)}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={p.featured}
                        aria-label="Produit vedette"
                        onClick={() => void toggleFeatured(p)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          p.featured ? "bg-primary" : "bg-outline"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                            p.featured ? "left-[22px]" : "left-0.5"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          p.in_stock
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {p.in_stock ? "En stock" : "Rupture"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <Link
                          href={`/admin/products/edit/${p.id}`}
                          aria-label="Modifier"
                          className="rounded-lg p-2 text-on-background/70 hover:bg-surface-variant"
                        >
                          <span className="material-symbols-outlined">edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => void remove(p)}
                          disabled={busy}
                          aria-label="Supprimer"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Mobile stacked cards */}
          <ul className="divide-y divide-outline/40 md:hidden">
            {filtered.map((p) => {
              const img = mainImage(p);
              return (
                <li key={p.id} className="flex gap-3 p-3">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt={p.name} className="h-16 w-14 shrink-0 rounded-md border border-outline object-cover" />
                  ) : (
                    <span className="flex h-16 w-14 shrink-0 items-center justify-center rounded-md bg-surface-variant text-on-background/40">
                      <span className="material-symbols-outlined">image</span>
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold">{p.name}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          p.in_stock ? "bg-green-100 text-green-800" : "bg-red-100 text-red-700"
                        }`}
                      >
                        {p.in_stock ? "En stock" : "Rupture"}
                      </span>
                    </div>
                    <p className="text-xs text-on-background/60">
                      {CATEGORIES.find((c) => c.slug === p.category)?.label ?? p.category}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">{formatPrice(p.price)}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={p.featured}
                          aria-label="Produit vedette"
                          onClick={() => void toggleFeatured(p)}
                          className={`relative h-5 w-9 rounded-full transition-colors ${
                            p.featured ? "bg-primary" : "bg-outline"
                          }`}
                        >
                          <span
                            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${
                              p.featured ? "left-[18px]" : "left-0.5"
                            }`}
                          />
                        </button>
                        <Link
                          href={`/admin/products/edit/${p.id}`}
                          aria-label="Modifier"
                          className="rounded-lg p-1.5 text-on-background/70 hover:bg-surface-variant"
                        >
                          <span className="material-symbols-outlined text-lg">edit</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => void remove(p)}
                          disabled={busy}
                          aria-label="Supprimer"
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          <span className="material-symbols-outlined text-lg">delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
