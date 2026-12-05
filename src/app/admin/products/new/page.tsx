"use client";

import Link from "next/link";
import ProductForm from "@/components/admin/ProductForm";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <nav className="flex items-center gap-1.5 text-sm text-on-background/60">
        <Link href="/admin/products" className="hover:text-primary">
          Produits
        </Link>
        <span>/</span>
        <span className="font-medium text-on-background">Ajouter un produit</span>
      </nav>
      <h1 className="text-xl font-bold md:text-2xl">Ajouter un produit</h1>
      <ProductForm mode="new" />
    </div>
  );
}
