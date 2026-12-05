"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { formatPrice } from "@/lib/format";
import { DELIVERY_METHODS, STORE_CONFIG } from "@/lib/storeConfig";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/lib/types";

const RATE_KEY = "melina:last-order";

function subscribeDesktopViewport(callback: () => void) {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getDesktopViewport() {
  return window.matchMedia("(min-width: 768px)").matches;
}

function readRateKey(): number {
  if (typeof window === "undefined") return 0;
  return Number(sessionStorage.getItem(RATE_KEY) ?? 0);
}

export default function CheckoutView({
  id,
  color,
  size,
}: {
  id: string;
  color: string | null;
  size: string | null;
}) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "notfound">("loading");
  const [quantity, setQuantity] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [commune, setCommune] = useState("");
  const [method, setMethod] = useState<"pickup" | "home" | "desk">("home");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [summaryToggled, setSummaryToggled] = useState<boolean | null>(null);
  const desktopViewport = useSyncExternalStore(subscribeDesktopViewport, getDesktopViewport, () => true);
  const summaryOpen = summaryToggled ?? desktopViewport;

  useEffect(() => {
    let cancelled = false;
    supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !data) setState("notfound");
        else {
          setProduct(data);
          setState("ready");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const variant = useMemo(() => {
    if (!product) return null;
    return (
      product.variants.find((v) => v.color === color) ??
      product.variants.find((v) => v.in_stock) ??
      product.variants[0] ??
      null
    );
  }, [product, color]);

  const selectedSize = variant && variant.sizes.length > 0 ? (size ?? variant.sizes[0]) : "Taille unique";
  const unitPrice = product?.price ?? 0;
  const total = unitPrice * quantity;
  const isPickup = method === "pickup";

  if (state === "loading") {
    return (
      <div className="flex min-h-[60dvh] items-center justify-center">
        <span className="material-symbols-outlined animate-spin text-4xl text-primary">
          progress_activity
        </span>
      </div>
    );
  }

  if (state === "notfound" || !product || !variant) {
    return (
      <div className="flex min-h-[60dvh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-lg font-medium">Produit introuvable</p>
        <Link
          href="/"
          className="rounded-full bg-primary-container px-6 py-3 text-sm font-semibold text-on-primary-container"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting || success) return;
    if (!product || !variant) return;
    setError(null);

    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (name.trim().length < 2) return setError("Veuillez indiquer votre nom complet.");
    if (!STORE_CONFIG.phoneRegex.test(cleanPhone))
      return setError("Numéro de téléphone invalide (ex : 0542225112).");
    if (!isPickup && wilaya.trim().length < 2)
      return setError("Veuillez indiquer votre wilaya (au moins 2 caractères).");
    if (!isPickup && commune.trim().length < 2)
      return setError("Veuillez indiquer votre commune.");
    if (note.length > 500) return setError("La note est trop longue (500 caractères max).");

    const last = readRateKey();
    if (Date.now() - last < STORE_CONFIG.orderRateLimitSeconds * 1000) {
      const wait = Math.ceil(
        (STORE_CONFIG.orderRateLimitSeconds * 1000 - (Date.now() - last)) / 1000
      );
      return setError(`Veuillez patienter ${wait} seconde(s) avant une nouvelle commande.`);
    }

    setSubmitting(true);
    try {
      const { error: insertError } = await supabase.from("orders").insert({
        product_id: product.id,
        product_name: product.name,
        unit_price: unitPrice,
        customer_name: name.trim(),
        phone: cleanPhone,
        wilaya: wilaya.trim(),
        commune: commune.trim(),
        delivery_method: method,
        quantity,
        selected_color: variant.color,
        selected_size: selectedSize,
        total_price: total,
        note: note.trim() || null,
        status: "new",
      });
      if (insertError) throw insertError;

      sessionStorage.setItem(RATE_KEY, String(Date.now()));
      window.dispatchEvent(new Event("melina:order-success"));
      setSuccess(true);
      setTimeout(() => router.push("/"), 3000);
    } catch {
      setError("L'envoi a échoué. Réessayez ou commandez via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-4 px-6 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
          <span className="material-symbols-outlined text-4xl text-green-600">check_circle</span>
        </span>
        <h1 className="font-display-xl text-2xl font-bold">Commande reçue !</h1>
        <p className="max-w-sm text-on-background/70">
          Nous vous contacterons très bientôt pour confirmer.
        </p>
        <Link
          href="/"
          className="rounded-full bg-primary-container px-6 py-3 text-sm font-semibold text-on-primary-container"
        >
          Retour à l&apos;accueil
        </Link>
        <a
          href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          Nous écrire sur WhatsApp
        </a>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none transition-colors focus:border-primary";

  return (
    <div className="mx-auto max-w-[var(--spacing-container-max)] px-[var(--spacing-gutter)] py-8 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <h1 className="font-display-xl text-2xl font-bold sm:text-3xl">Finaliser la commande</h1>

      <form
        onSubmit={submit}
        className="mt-6 grid items-start gap-6 md:grid-cols-[1fr_360px]"
      >
        {/* Form */}
        <div className="order-2 space-y-5 md:order-1">
          <div>
            <label htmlFor="qty" className="mb-2 block text-sm font-semibold">
              Quantité
            </label>
            <div className="flex w-36 items-center rounded-xl border border-outline">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-3 text-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Diminuer"
              >
                −
              </button>
              <span id="qty" className="flex-1 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="px-4 py-3 text-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Augmenter"
              >
                +
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold">
                Nom complet *
              </label>
              <input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex : Amina Benali"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="phone" className="mb-2 block text-sm font-semibold">
                Téléphone *
              </label>
              <input
                id="phone"
                required
                inputMode="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Ex : 05 42 22 51 12"
                className={inputClass}
              />
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Mode de livraison *</legend>
            <div className="space-y-2">
              {DELIVERY_METHODS.map((dm) => (
                <label
                  key={dm.value}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                    method === dm.value
                      ? "border-primary bg-primary-container/40"
                      : "border-outline"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery"
                    value={dm.value}
                    checked={method === dm.value}
                    onChange={() => setMethod(dm.value as typeof method)}
                    className="accent-primary"
                  />
                  {dm.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="wilaya" className="mb-2 block text-sm font-semibold">
                Wilaya {isPickup ? <span className="font-normal text-on-background/50">(optionnel)</span> : "*"}
              </label>
              <input
                id="wilaya"
                value={wilaya}
                onChange={(e) => setWilaya(e.target.value)}
                placeholder="Ex : Chlef"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="commune" className="mb-2 block text-sm font-semibold">
                Commune {isPickup ? <span className="font-normal text-on-background/50">(optionnel)</span> : "*"}
              </label>
              <input
                id="commune"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                placeholder="Ex : Chlef centre-ville"
                className={inputClass}
              />
            </div>
          </div>

          {isPickup && (
            <p className="flex items-center gap-2 rounded-xl bg-surface-container-low px-4 py-3 text-sm text-on-background/70">
              <span className="material-symbols-outlined text-base text-primary">store</span>
              Retrait gratuit à {STORE_CONFIG.address}
            </p>
          )}

          <div>
            <label htmlFor="note" className="mb-2 block text-sm font-semibold">
              Note <span className="font-normal text-on-background/50">(optionnel)</span>
            </label>
            <textarea
              id="note"
              rows={3}
              value={note}
              maxLength={500}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Indication pour la livraison, couleur de référence…"
              className="w-full rounded-xl border border-outline bg-background px-4 py-3 text-base outline-none transition-colors focus:border-primary"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-primary-container px-6 py-3.5 text-sm font-semibold text-on-primary-container transition-transform hover:scale-[1.02] disabled:opacity-60"
          >
            {submitting ? "Envoi en cours…" : `Confirmer la commande — ${formatPrice(total)}`}
          </button>
        </div>

        {/* Summary */}
        <div className="order-1 md:order-2 md:sticky md:top-24">
          <details open={summaryOpen} onToggle={(e) => setSummaryToggled(e.currentTarget.open)}>
            <summary className="cursor-pointer rounded-xl border border-outline/60 bg-surface-container-low px-4 py-3 text-sm font-semibold md:cursor-default">
              Résumé de la commande
            </summary>
            <div className="mt-3 rounded-xl border border-outline/60 bg-surface-container-low p-4">
              <div className="flex gap-3">
                <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-surface-variant">
                  {variant.images[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={variant.images[0]} alt="" className="h-full w-full object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{product.name}</p>
                  <p className="mt-1 text-xs text-on-background/70">
                    {variant.color} · {selectedSize}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-primary">
                    {formatPrice(unitPrice)}
                  </p>
                </div>
              </div>
              <div className="mt-4 space-y-1.5 border-t border-outline/60 pt-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-on-background/70">Quantité</span>
                  <span>{quantity}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>
              <p className="mt-3 text-xs text-on-background/60">
                Les frais de livraison seront confirmés par téléphone.
              </p>
            </div>
          </details>
        </div>
      </form>
    </div>
  );
}
