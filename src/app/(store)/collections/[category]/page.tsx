import { notFound } from "next/navigation";
import CategoryView from "./view";
import { CATEGORIES } from "@/lib/storeConfig";

// Route has dynamic params + client-side data fetching; no meaningful static shell.
export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) return {};
  return { title: `${cat.label} — Boutique Mélina` };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const cat = CATEGORIES.find((c) => c.slug === category);
  if (!cat) notFound();
  return <CategoryView category={cat.slug} label={cat.label} />;
}
