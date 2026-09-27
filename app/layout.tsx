import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { scriptCiel } from "@/lib/ciel";
import { cssTheme } from "@/theme/css";
import { CIELS } from "@/theme/theme";
import HorlogeCiel from "@/components/ui/HorlogeCiel";
import Confettis from "@/components/ui/Confettis";
import Annonce from "@/components/ui/Annonce";
import Navigation from "@/components/ui/Navigation";
import ServiceWorker from "@/components/ui/ServiceWorker";
import "./globals.css";

// Polices du thème (theme/theme.ts → POLICES)
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["300", "400", "500", "600"] });

// Sur Vercel, l'adresse publique du site est fournie au moment du build
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: "Nuages", template: "%s · Nuages" },
  description: "Chaque jour, un nuage de culture générale et de philosophie à explorer.",
  applicationName: "Nuages",
  appleWebApp: { capable: true, title: "Nuages", statusBarStyle: "default" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: CIELS.nuit.haut },
    { color: CIELS.aube.haut },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${outfit.variable} antialiased`} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssTheme() }} />
        <script dangerouslySetInnerHTML={{ __html: scriptCiel }} />
      </head>
      <body className="min-h-dvh">
        <div className="ciel-fond" aria-hidden />
        <div className="etoiles" aria-hidden />
        <div className="astre" aria-hidden />
        <div className="lune" aria-hidden />
        <HorlogeCiel />
        {children}
        <Navigation />
        <ServiceWorker />
        <Confettis />
        <Annonce />
      </body>
    </html>
  );
}
