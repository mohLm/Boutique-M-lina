import EditProductView from "./view";

// Client page can't export `instant`; keep a thin server page that opts the route out.
export const instant = false;

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditProductView id={id} />;
}
