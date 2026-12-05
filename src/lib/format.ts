import { STORE_CONFIG } from "./storeConfig";

export const formatPrice = (n: number) =>
  `${new Intl.NumberFormat("fr-FR").format(n)} ${STORE_CONFIG.currencySuffix}`;

export const buildWhatsAppLink = (message: string) =>
  `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
