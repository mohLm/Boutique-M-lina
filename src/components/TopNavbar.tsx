"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CATEGORIES, STORE_CONFIG } from "@/lib/storeConfig";
import { useI18n } from "@/lib/i18n";

const linkClass = (active: boolean) =>
  `relative px-3 py-2 text-sm font-medium transition-colors ${active
    ? "text-primary border-b-2 border-primary"
    : "text-on-background/70 hover:text-primary"
  }`;

export default function TopNavbar() {
  const pathname = usePathname();
  const { t, toggleLang } = useI18n();
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <nav className="hidden md:flex fixed top-0 inset-x-0 z-40 h-16 items-center justify-between gap-4 border-b border-outline/60 bg-[#17110e]/95 px-6 backdrop-blur-xl">
      {/* Logo */}
      <Link
        href="/"
        aria-label="Boutique Mélina, home"
        className="me-auto flex items-center focus-visible:outline-2 focus-visible:outline-[#c9a24b] focus-visible:outline-offset-[3px]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/logo-wordmark.png"
          srcSet="/brand/logo-wordmark.png 1x, /brand/logo-wordmark@2x.png 2x, /brand/logo-wordmark@3x.png 3x"
          alt="Mélina Boutique"
          width={181}
          height={48}
          loading="eager"
          fetchPriority="high"
          className="h-10 w-auto object-contain md:h-12"
        />
      </Link>

      <div className="flex items-center gap-1">
        <Link href="/" className={linkClass(pathname === "/")}>
          {t.nav.home}
        </Link>
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setCategoriesOpen((v) => !v)}
            className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${pathname.startsWith("/collections")
              ? "text-primary border-b-2 border-primary"
              : "text-on-background/70 hover:text-primary"
              }`}
            aria-expanded={categoriesOpen}
          >
            {t.nav.categories}
            <span className="material-symbols-outlined text-base">
              {categoriesOpen ? "expand_less" : "expand_more"}
            </span>
          </button>
          {categoriesOpen && (
            <div className="absolute left-0 top-full z-50 min-w-56 rounded-[10px] border border-[var(--line)] bg-[var(--cocoa)] py-2">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/collections/${cat.slug}`}
                  onClick={() => setCategoriesOpen(false)}
                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-on-background/80 transition-colors hover:bg-primary-container hover:text-primary"
                >
                  <span className="material-symbols-outlined text-base">{cat.icon}</span>
                  {t.categories[cat.slug] ?? cat.label}
                </Link>
              ))}
            </div>
          )}
        </div>
        <Link href="/#nous-trouver" className={linkClass(false)}>
          {t.nav.findUs}
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleLang}
          aria-label={t.nav.switchLangAria}
          className="btn-foil-outline px-2.5 py-1 text-xs font-semibold"
        >
          {t.nav.switchLang}
        </button>
        <a
          href={STORE_CONFIG.tiktokUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="TikTok"
          className="rounded-full p-2 text-on-background/70 transition-colors hover:text-primary"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
          </svg>
        </a>
        <a
          href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp"
          className="rounded-full p-2 text-on-background/70 transition-colors hover:text-primary"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
          </svg>
        </a>
      </div>
    </nav>
  );
}
