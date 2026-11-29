import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import { scriptCiel } from "@/lib/ciel";
import { SITE } from "@/lib/site";
import { cssTheme } from "@/theme/css";
import { CIELS } from "@/theme/theme";
import { ECRANS_IPHONE } from "@/theme/logo";
import Logo from "@/components/ui/Logo";
import FinDemarrage from "@/components/ui/FinDemarrage";
import HorlogeCiel from "@/components/ui/HorlogeCiel";
import Confettis from "@/components/ui/Confettis";
import Annonce from "@/components/ui/Annonce";
import QuoiDeNeuf from "@/components/ui/QuoiDeNeuf";
import Navigation from "@/components/ui/Navigation";
import ServiceWorker from "@/components/ui/ServiceWorker";
import HorsLigne from "@/components/ui/HorsLigne";
import "./globals.css";

// Polices du thème (theme/theme.ts → POLICES)
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: "Nuages — culture générale et philosophie, un nuage par jour", template: "%s · Nuages" },
  description:
    "Nuages : chaque jour, un nuage de culture générale et de philosophie à explorer — penseurs, œuvres, époques et idées, expliqués simplement.",
  applicationName: "Nuages",
  authors: [{ name: "Evrane Guincetre" }],
  // Validation de la propriété dans Google Search Console
  verification: { google: "ljX6QuK9LTjcQOiA7SdEOYogEoRtorfhET1GhWsyIPc" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Nuages",
    title: "Nuages — culture générale et philosophie, un nuage par jour",
    description: "Chaque jour, un nuage de culture générale et de philosophie à explorer.",
  },
  appleWebApp: {
    capable: true,
    title: "Nuages",
    statusBarStyle: "black-translucent",
    // Écran de démarrage iPhone (fond bleu nuit, logo au centre)
    startupImage: ECRANS_IPHONE.map(([l, h, lc, hc, d]) => ({
      url: `/icons/demarrage-${l}x${h}.png`,
      media: `(device-width: ${lc}px) and (device-height: ${hc}px) and (-webkit-device-pixel-ratio: ${d}) and (orientation: portrait)`,
    })),
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: CIELS.nuit.haut,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${cormorant.variable} ${outfit.variable} antialiased`} suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssTheme() }} />
        <script dangerouslySetInnerHTML={{ __html: scriptCiel }} />
        {/* L'écran de démarrage ne s'affiche qu'une fois par session */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem("nuages-demarre"))document.documentElement.classList.add("deja-demarre")}catch(e){}`,
          }}
        />
      </head>
      <body className="min-h-dvh">
        <div id="demarrage" aria-hidden>
          <Logo mot anime />
        </div>
        <FinDemarrage />
        <div className="ciel-fond" aria-hidden />
        <div className="etoiles" aria-hidden />
        <div className="astre" aria-hidden />
        <div className="lune" aria-hidden />
        <HorlogeCiel />
        {children}
        <Navigation />
        <ServiceWorker />
        <HorsLigne />
        <Confettis />
        <Annonce />
        <QuoiDeNeuf />
      </body>
    </html>
  );
}
