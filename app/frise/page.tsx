import type { Metadata } from "next";
import Redirection from "@/components/pages/Redirection";

export const metadata: Metadata = { title: "Époques" };

// Ancienne adresse de la frise : renvoie vers Catégories > Époques
export default function PageFrise() {
  return <Redirection vers="/categories/epoques/" />;
}
