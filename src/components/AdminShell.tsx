"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

const LINKS = [
  { href: "/admin/products", label: "Produits", icon: "inventory_2" },
  { href: "/admin/orders", label: "Commandes", icon: "receipt_long" },
];

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  async function logout() {
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  const isLogin = pathname === "/admin/login";
  if (isLogin) return <>{children}</>;

  const nav = (
    <nav className="flex flex-col gap-1">
      {LINKS.map((link) => {
        const active = pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
              active
                ? "bg-primary-container text-on-primary-container"
                : "text-on-background/70 hover:bg-surface-variant"
            }`}
          >
            <span className="material-symbols-outlined text-xl">{link.icon}</span>
            {link.label}
          </Link>
        );
      })}
      <Link
        href="/"
        onClick={() => setMenuOpen(false)}
        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-on-background/70 transition-colors hover:bg-surface-variant"
      >
        <span className="material-symbols-outlined text-xl">storefront</span>
        Retour à la boutique
      </Link>
      <button
        type="button"
        onClick={() => void logout()}
        className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
      >
        <span className="material-symbols-outlined text-xl">logout</span>
        Déconnexion
      </button>
    </nav>
  );

  return (
    <div className="min-h-screen bg-surface-container-low">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-outline/60 bg-background p-4 md:flex">
        <p className="mb-6 px-2 text-sm font-bold">Boutique Mélina — Admin</p>
        {nav}
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-outline/60 bg-background px-4 py-3 md:hidden">
        <p className="text-sm font-bold">Boutique Mélina — Admin</p>
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Menu"
          className="rounded-lg p-2 hover:bg-surface-variant"
        >
          <span className="material-symbols-outlined">{menuOpen ? "close" : "menu"}</span>
        </button>
      </div>
      {menuOpen && (
        <div className="border-b border-outline/60 bg-background p-3 md:hidden">{nav}</div>
      )}

      <main className="min-h-screen p-4 md:ml-60 md:p-8">{children}</main>
    </div>
  );
}
