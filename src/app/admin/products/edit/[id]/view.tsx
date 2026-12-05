"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProductForm from "@/components/admin/ProductForm";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

export default function EditProductView({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound">("loading");

  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (error || !data) {
          setState("notfound");
          return;
        }
        setProduct(data as Product);
        setState("ready");
      });
  }, [id]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <nav className="flex items-center gap-1.5 text-sm text-on-background/60">
        <Link href="/admin/products" className="hover:text-primary">
          Produits
        </Link>
        <span>/</span>
        <span className="font-medium text-on-background">Modifier le produit</span>
      </nav>
      <h1 className="text-xl font-bold md:text-2xl">Modifier le produit</h1>

      {state === "loading" && (
        <div className="flex justify-center py-20">
          <span className="material-symbols-outlined animate-spin text-3xl text-primary">
            progress_activity
          </span>
        </div>
      )}
      {state === "notfound" && (
        <div className="space-y-3 rounded-2xl border border-outline/60 bg-background py-16 text-center">
          <p className="text-on-background/60">Produit introuvable.</p>
          <Link href="/admin/products" className="text-sm font-semibold text-primary hover:underline">
            ← Retour aux produits
          </Link>
        </div>
      )}
      {state === "ready" && product && (
        <ProductForm mode="edit" product={product} />
      )}
    </div>
  );
}
