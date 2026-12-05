"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Lang = "fr" | "ar";

const STORAGE_KEY = "melina_lang";

const DICTIONARY = {
  fr: {
    nav: {
      home: "Accueil",
      categories: "Catégories",
      findUs: "Nous trouver",
      whatsapp: "WhatsApp",
      tiktok: "TikTok",
      switchLang: "العربية",
      switchLangAria: "Passer en arabe",
    },
    hero: {
      title: "Accessoires & mode",
      badge: "BOUTIQUE",
      subtitle:
        "Casquettes, bonnets, lunettes et bijoux — à Chlef et livrés partout en Algérie",
      ctaPrimary: "Découvrir la collection",
      ctaWhatsapp: "Commander sur WhatsApp",
    },
    sections: {
      featured: "Nouveautés & coups de cœur",
      featuredEmpty: "Les produits arrivent bientôt — suivez-nous sur TikTok !",
      categories: "Catégories",
      findUs: "Nous trouver",
      openHours: "Ouvert 7j/7 · Livraison dans toutes les wilayas",
      writeWhatsapp: "Écrire sur WhatsApp",
      followTiktok: "Suivre sur TikTok",
      googleMaps: "Voir sur Google Maps",
    },
    product: {
      view: "Voir le produit",
      outOfStock: "Rupture de stock",
      badges: {
        new: "Nouveau",
        promo: "Promo",
        bestseller: "Meilleure vente",
      } as Record<string, string>,
    },
    footer: {
      tagline: "Accessoires & mode à Chlef",
      tiktokPrompt: "Suivez-nous sur TikTok pour découvrir les nouveautés",
      admin: "Espace admin",
    },
    categories: {
      casquettes: "Casquettes",
      bonnets: "Bonnets",
      lunettes: "Lunettes",
      berets: "Bérets",
      bijoux: "Bijoux",
      accessoires: "Accessoires",
    } as Record<string, string>,
  },
  ar: {
    nav: {
      home: "الرئيسية",
      categories: "الفئات",
      findUs: "موقعنا",
      whatsapp: "واتساب",
      tiktok: "تيك توك",
      switchLang: "FR",
      switchLangAria: "التبديل إلى الفرنسية",
    },
    hero: {
      title: "إكسسوارات وموضة",
      badge: "بوتيك",
      subtitle: "قبعات، بونيه، نظارات شمسية ومجوهرات — في الشلف والتوصيل لكل الولايات",
      ctaPrimary: "اكتشف التشكيلة",
      ctaWhatsapp: "اطلب عبر واتساب",
    },
    sections: {
      featured: "الجديد والأكثر طلباً",
      featuredEmpty: "المنتجات قادمة قريباً — تابعونا على تيك توك!",
      categories: "الفئات",
      findUs: "موقعنا",
      openHours: "مفتوح طوال الأسبوع · التوصيل لجميع الولايات",
      writeWhatsapp: "راسلنا على واتساب",
      followTiktok: "تابعنا على تيك توك",
      googleMaps: "عرض على خرائط قوقل",
    },
    product: {
      view: "عرض المنتج",
      outOfStock: "نفذت الكمية",
      badges: {
        new: "جديد",
        promo: "تخفيض",
        bestseller: "الأكثر مبيعاً",
      } as Record<string, string>,
    },
    footer: {
      tagline: "إكسسوارات وموضة في الشلف",
      tiktokPrompt: "تابعونا على تيك توك لاكتشاف أحدث المنتجات",
      admin: "لوحة الإدارة",
    },
    categories: {
      casquettes: "قبعات",
      bonnets: "بونيه",
      lunettes: "نظارات",
      berets: "بيريه",
      bijoux: "مجوهرات",
      accessoires: "إكسسوارات",
    } as Record<string, string>,
  },
} as const;

type I18nContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (typeof DICTIONARY)[Lang];
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("fr");

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "ar" || saved === "fr") {
      setLangState(saved);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    window.localStorage.setItem(STORAGE_KEY, lang);
  }, [lang]);

  const setLang = (next: Lang) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === "fr" ? "ar" : "fr"));

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t: DICTIONARY[lang] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      lang: "fr" as Lang,
      setLang: () => {},
      toggleLang: () => {},
      t: DICTIONARY.fr,
    };
  }
  return ctx;
}
