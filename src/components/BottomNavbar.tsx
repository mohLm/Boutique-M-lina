"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buildWhatsAppLink } from "@/lib/format";
import { STORE_CONFIG } from "@/lib/storeConfig";
import { useI18n } from "@/lib/i18n";

const tabs = [
  { key: "home", label: "Accueil", icon: "home", href: "/" },
  { key: "categories", label: "Catégories", icon: "grid_view", href: "/#categories" },
  {
    key: "whatsapp",
    label: "WhatsApp",
    icon: "chat",
    href: buildWhatsAppLink("Bonjour Boutique Mélina, j'ai une question."),
    external: true,
  },
  {
    key: "tiktok",
    label: "TikTok",
    icon: "movie",
    href: STORE_CONFIG.tiktokUrl,
    external: true,
  },
] as const;

export default function BottomNavbar() {
  const pathname = usePathname();
  const { t, toggleLang } = useI18n();

  const labelMap: Record<string, string> = {
    home: t.nav.home,
    categories: t.nav.categories,
    whatsapp: t.nav.whatsapp,
    tiktok: t.nav.tiktok,
  };

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 border-t border-outline/60 bg-background/90 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Navigation principale"
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const active = "href" in tab && !("external" in tab && tab.external) && pathname === tab.href;
          const content = (
            <>
              <span
                className={`material-symbols-outlined text-[22px] transition-transform ${
                  active ? "scale-110 text-primary" : "text-on-background/70"
                }`}
              >
                {tab.icon}
              </span>
              <span
                className={`text-[11px] leading-none ${
                  active ? "font-semibold text-primary" : "text-on-background/70"
                }`}
              >
                {labelMap[tab.key] ?? tab.label}
              </span>
            </>
          );
          const className = "flex flex-col items-center justify-center gap-1 py-3 min-h-[44px]";

          if ("external" in tab && tab.external) {
            return (
              <a
                key={tab.key}
                href={tab.href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
              >
                {content}
              </a>
            );
          }
          return (
            <Link key={tab.key} href={tab.href} className={className}>
              {content}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={toggleLang}
          aria-label={t.nav.switchLangAria}
          className="flex flex-col items-center justify-center gap-1 py-2.5 text-[var(--gold)]"
        >
          <span className="material-symbols-outlined text-[22px]">translate</span>
          <span className="text-[11px] font-semibold leading-none">{t.nav.switchLang}</span>
        </button>
      </div>
    </nav>
  );
}
