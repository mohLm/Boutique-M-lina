import type { ReactNode } from "react";
import TopNavbar from "@/components/TopNavbar";
import BottomNavbar from "@/components/BottomNavbar";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { I18nProvider } from "@/lib/i18n";

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <TopNavbar />
      {/* Padding compensates the fixed desktop navbar + mobile bottom navbar */}
      <main className="flex-1 pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0 md:pt-16">
        {children}
      </main>
      <Footer />
      <BottomNavbar />
      <WhatsAppButton />
    </I18nProvider>
  );
}
