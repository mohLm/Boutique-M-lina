import CheckoutView from "./view";

// Route has dynamic params + client-side data fetching; no meaningful static shell.
export const instant = false;

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ color?: string; size?: string }>;
}) {
  const { id } = await params;
  const { color, size } = await searchParams;
  return <CheckoutView id={id} color={color ?? null} size={size ?? null} />;
}
