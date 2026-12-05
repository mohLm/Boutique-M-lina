import ProductView from "./view";

// Route has dynamic params + client-side data fetching; no meaningful static shell.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return { title: `Produit — Boutique Mélina`, description: `Détails du produit ${id}` };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductView id={id} />;
}
