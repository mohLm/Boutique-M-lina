"use client";

import { useEffect, useMemo, useState } from "react";
import { DELIVERY_METHODS } from "@/lib/storeConfig";
import { formatPrice } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { Order, OrderStatus } from "@/lib/types";

const STATUS_META: Record<OrderStatus, { label: string; dot: string; select: string }> = {
  new: { label: "Nouvelle", dot: "bg-blue-500", select: "text-blue-700" },
  processing: { label: "En cours", dot: "bg-amber-500", select: "text-amber-700" },
  completed: { label: "Terminée", dot: "bg-green-600", select: "text-green-700" },
  cancelled: { label: "Annulée", dot: "bg-red-500", select: "text-red-700" },
};

const TABS: { value: OrderStatus | ""; label: string }[] = [
  { value: "", label: "Toutes" },
  { value: "new", label: "Nouvelles" },
  { value: "processing", label: "En cours" },
  { value: "completed", label: "Terminées" },
  { value: "cancelled", label: "Annulées" },
];

// Common French color names → hex for swatches (blueprint PAGE 13)
const COLOR_HEX: Record<string, string> = {
  noir: "#1c1c1c",
  blanc: "#ffffff",
  beige: "#e6dac3",
  marron: "#6b4f3a",
  camel: "#c68b59",
  rose: "#f0a9b8",
  rouge: "#d32f2f",
  bleu: "#3b6ea5",
  vert: "#4a7c59",
  gris: "#9e9e9e",
  dore: "#d4af37",
  doré: "#d4af37",
  argente: "#c0c0c0",
  argenté: "#c0c0c0",
  crème: "#fffdd0",
  creme: "#fffdd0",
};

function swatchFor(colorName: string): string | null {
  const lower = colorName.toLowerCase();
  const hit = Object.keys(COLOR_HEX).find((key) => lower.includes(key));
  return hit ? COLOR_HEX[hit] : null;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
}

function deliveryLabel(value: string): string {
  return DELIVERY_METHODS.find((m) => m.value === value)?.label ?? value;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [tab, setTab] = useState<OrderStatus | "">("");
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setOrders([]);
          return;
        }
        setOrders((data as Order[]) ?? []);
      });
  }, []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { "": orders?.length ?? 0 };
    for (const t of TABS.slice(1)) c[t.value] = orders?.filter((o) => o.status === t.value).length ?? 0;
    return c;
  }, [orders]);

  const visible = useMemo(() => {
    if (!orders) return [];
    return tab === "" ? orders : orders.filter((o) => o.status === tab);
  }, [orders, tab]);

  async function setStatus(id: string, status: OrderStatus) {
    setOrders((list) => (list ?? []).map((o) => (o.id === id ? { ...o, status } : o)));
    await supabase.from("orders").update({ status }).eq("id", id);
  }

  const waLink = (o: Order) =>
    `https://wa.me/213${o.phone.slice(1)}?text=${encodeURIComponent(
      `Bonjour, votre commande "${o.product_name}" (${formatPrice(o.total_price)}) est confirmée !`
    )}`;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="text-xl font-bold md:text-2xl">Commandes</h1>

      {/* Status tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTab(t.value)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.value
                ? "bg-primary-container text-on-primary-container"
                : "border border-outline text-on-background/70 hover:bg-surface-variant"
            }`}
          >
            {t.label}
            <span className="ml-1.5 text-xs font-normal opacity-70">{counts[t.value] ?? 0}</span>
          </button>
        ))}
      </div>

      {orders === null ? (
        <div className="flex justify-center py-16">
          <span className="material-symbols-outlined animate-spin text-3xl text-primary">
            progress_activity
          </span>
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-2xl border border-outline/60 bg-background py-16 text-center text-on-background/60">
          Aucune commande
        </p>
      ) : (
        <ul className="space-y-3">
          {visible.map((o) => {
            const swatch = swatchFor(o.selected_color);
            const open = expanded === o.id;
            return (
              <li
                key={o.id}
                className="overflow-hidden rounded-2xl border border-outline/60 bg-background"
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setExpanded(open ? null : o.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setExpanded(open ? null : o.id);
                    }
                  }}
                  className="flex cursor-pointer flex-col gap-3 p-4 md:flex-row md:items-center"
                >
                  <div className="flex items-center gap-3 md:w-52">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STATUS_META[o.status].dot}`} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{o.customer_name}</p>
                      <p className="text-xs text-on-background/60">{formatDate(o.created_at)}</p>
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">
                      {o.product_name}
                      <span className="ml-2 text-xs text-on-background/60">×{o.quantity}</span>
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-on-background/60">
                      <span className="flex items-center gap-1">
                        {swatch && (
                          <span
                            className="inline-block h-3 w-3 rounded-full border border-outline"
                            style={{ backgroundColor: swatch }}
                          />
                        )}
                        {o.selected_color}
                      </span>
                      {o.selected_size !== "Taille unique" && (
                        <span className="rounded-full border border-outline px-2 py-0.5 font-medium text-on-background">
                          {o.selected_size}
                        </span>
                      )}
                      <span>· {o.wilaya}</span>
                      <span>· {deliveryLabel(o.delivery_method)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 md:justify-end">
                    <span className="text-sm font-bold">{formatPrice(o.total_price)}</span>
                    <select
                      value={o.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => void setStatus(o.id, e.target.value as OrderStatus)}
                      className={`rounded-lg border border-outline bg-background px-2 py-1.5 text-xs font-semibold outline-none ${STATUS_META[o.status].select}`}
                    >
                      {(Object.keys(STATUS_META) as OrderStatus[]).map((s) => (
                        <option key={s} value={s}>
                          {STATUS_META[s].label}
                        </option>
                      ))}
                    </select>
                    <span
                      className={`material-symbols-outlined text-xl text-on-background/50 transition-transform ${open ? "rotate-180" : ""}`}
                    >
                      expand_more
                    </span>
                  </div>
                </div>

                {open && (
                  <div className="grid gap-4 border-t border-outline/60 bg-surface-container-low p-4 text-sm md:grid-cols-3">
                    <div>
                      <p className="mb-1.5 text-xs font-bold uppercase text-on-background/50">
                        Client
                      </p>
                      <p className="font-medium">{o.customer_name}</p>
                      <p className="text-on-background/70">{o.phone}</p>
                      <p className="text-on-background/70">
                        {o.commune ? `${o.commune}, ` : ""}
                        {o.wilaya}
                      </p>
                      <p className="text-on-background/70">{deliveryLabel(o.delivery_method)}</p>
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-bold uppercase text-on-background/50">
                        Commande
                      </p>
                      <p className="font-medium">{o.product_name}</p>
                      <p className="text-on-background/70">
                        {o.selected_color}
                        {o.selected_size !== "Taille unique" ? ` · ${o.selected_size}` : ""}
                      </p>
                      <p className="text-on-background/70">
                        {formatPrice(o.unit_price)} × {o.quantity} ={" "}
                        <strong className="text-on-background">{formatPrice(o.total_price)}</strong>
                      </p>
                      {o.note && <p className="mt-1 text-on-background/70">📝 {o.note}</p>}
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-bold uppercase text-on-background/50">
                        Statut & actions
                      </p>
                      <p className="text-on-background/70">{formatDate(o.created_at)}</p>
                      <p className="text-on-background/70">{STATUS_META[o.status].label}</p>
                      <div className="mt-2 flex gap-2">
                        <a
                          href={`tel:${o.phone}`}
                          className="flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container"
                        >
                          <span className="material-symbols-outlined text-sm">call</span>
                          Appeler
                        </a>
                        <a
                          href={waLink(o)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 rounded-full bg-green-600 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <span className="material-symbols-outlined text-sm">chat</span>
                          WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
