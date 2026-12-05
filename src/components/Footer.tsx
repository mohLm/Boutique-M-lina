"use client";

import Link from "next/link";
import { STORE_CONFIG } from "@/lib/storeConfig";
import { useI18n } from "@/lib/i18n";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="mt-auto border-t border-outline/60 bg-surface-container-low">
      <div className="mx-auto max-w-[var(--spacing-container-max)] px-[var(--spacing-gutter)] py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            {/* Logo */}
            <p className="font-display-xl text-xl font-bold tracking-[0.04em] text-[var(--gold)]">
              {STORE_CONFIG.name}
            </p>
            <p className="mt-1 max-w-[52ch] text-sm text-[var(--mute)]">{t.footer.tagline}</p>
            <p className="mt-4 max-w-[52ch] text-sm text-[var(--mute)]">{STORE_CONFIG.address}</p>
            <a
              href={`https://wa.me/${STORE_CONFIG.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-primary transition-opacity hover:opacity-80"
            >
              <span className="material-symbols-outlined text-base">chat</span>
              {STORE_CONFIG.whatsappDisplay}
            </a>
          </div>

          <div className="md:text-right">
            <a
              href={STORE_CONFIG.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative inline-block font-display-xl text-2xl font-bold"
            >
              @{STORE_CONFIG.tiktokHandle}
              <span
                className="absolute -bottom-1 left-0 h-0.5 w-0 bg-primary transition-all duration-300 group-hover:w-full"
                aria-hidden
              />
            </a>
            <p className="mt-3 max-w-[52ch] text-sm text-[var(--mute)] md:ml-auto">
              {t.footer.tiktokPrompt}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-2 border-t border-outline/60 pt-6 text-xs text-on-background/60 md:flex-row md:justify-between">
          <p>© {STORE_CONFIG.name}</p>
          <Link href="/admin" className="transition-colors hover:text-primary">
            {t.footer.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
