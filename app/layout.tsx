import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import { scriptCiel } from "@/lib/ciel";
import HorlogeCiel from "@/components/ui/HorlogeCiel";
import Confettis from "@/components/ui/Confettis";
import Annonce from "@/components/ui/Annonce";
import Navigation from "@/components/ui/Navigation";
import ServiceWorker from "@/components/ui/ServiceWorker";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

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
  themeColor: "#8cc7f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${newsreader.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptCiel }} />
      </head>
      <body className="min-h-dvh">
        <div className="ciel-fond" aria-hidden />
        <div className="etoiles" aria-hidden />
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
