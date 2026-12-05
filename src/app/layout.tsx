import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost, Tajawal } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jost = Jost({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const tajawal = Tajawal({
  variable: "--font-arabic",
  subsets: ["arabic"],
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Boutique Mélina – Accessoires et mode à Chlef",
  description:
    "Casquettes, bonnets, lunettes de soleil, bérets et accessoires de mode. Boutique à El Nasaem Mall, Chlef. Livraison dans toute l'Algérie.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#17110e",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      dir="ltr"
      className={`${cormorant.variable} ${jost.variable} ${tajawal.variable} h-full antialiased`}
    >
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#17110e" />
        {/* Material Symbols for UI icons (blueprint §6) */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/icon?family=Material+Symbols+Outlined"
        />
      </head>
      <body className="min-h-full flex flex-col bg-background text-on-background font-body-regular">
        {children}
      </body>
    </html>
  );
}
