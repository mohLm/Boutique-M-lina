export const STORE_CONFIG = {
  name: "Boutique Mélina",
  tagline: "Accessoires & mode",
  address: "El Nasaem Mall, Chlef centre-ville, Chlef",
  whatsappNumber: "213542225112", // international format, no "+" (for wa.me links)
  whatsappDisplay: "05 42 22 51 12",
  tiktokHandle: "boutiquemelina02",
  tiktokUrl: "https://www.tiktok.com/@boutiquemelina02",
  currencySuffix: "DA",
  // Algerian mobile numbers: 05 / 06 / 07 + 8 digits
  phoneRegex: /^0[567][0-9]{8}$/,
  orderRateLimitSeconds: 60,
};

// Editable list — the owner can add/remove categories (e.g. seasonal ones)
export const CATEGORIES = [
  { slug: "casquettes-hiver", label: "Casquettes d'hiver", icon: "checkroom" },
  { slug: "bonnets", label: "Bonnets & bonnets russes", icon: "ac_unit" },
  { slug: "lunettes", label: "Lunettes de soleil", icon: "eyeglasses" },
  { slug: "berets", label: "Bérets & casquettes", icon: "styler" },
  { slug: "bijoux", label: "Bijoux & boucles d'oreilles", icon: "diamond" },
  { slug: "autres", label: "Autres accessoires", icon: "shopping_bag" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const DELIVERY_METHODS = [
  { value: "pickup", label: "Retrait en boutique (Chlef — El Nasaem Mall)" },
  { value: "home", label: "Livraison à domicile" },
  { value: "desk", label: "Livraison au bureau (point relais)" },
] as const;
