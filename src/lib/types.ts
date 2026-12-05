import type { CategorySlug } from "./storeConfig";

export interface Variant {
  color: string; // e.g. "Marron", "Beige", "Noir"
  hex: string; // swatch color
  images: string[]; // 1–5 PUBLIC URLs of photos uploaded to Supabase Storage (first = main image)
  sizes: string[]; // OPTIONAL — [] means "Taille unique"
  in_stock: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  old_price?: number | null;
  description: string;
  category: CategorySlug;
  in_stock: boolean; // derived: true if ANY variant is in stock
  featured: boolean;
  badge?: "new" | "promo" | "bestseller" | null;
  tiktok_url?: string | null;
  variants: Variant[];
  created_at: string;
  updated_at?: string | null;
}

export interface Order {
  id: string;
  product_id: string;
  product_name: string;
  unit_price: number;
  customer_name: string;
  phone: string;
  wilaya: string; // free text typed by the customer (no fixed list)
  commune: string;
  delivery_method: "pickup" | "home" | "desk";
  quantity: number;
  selected_color: string;
  selected_size: string; // "Taille unique" when the product has no sizes
  total_price: number;
  note?: string | null;
  status: "new" | "processing" | "completed" | "cancelled";
  created_at: string;
}

export type OrderStatus = Order["status"];
