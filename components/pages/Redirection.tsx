"use client";

import { useEffect } from "react";
import Link from "next/link";

// Redirection d'une ancienne adresse (site statique : pas de redirection côté serveur)
export default function Redirection({ vers }: { vers: string }) {
  useEffect(() => {
    window.location.replace(vers + window.location.hash);
  }, [vers]);
  return (
    <p className="p-8 text-center">
      <Link href={vers} className="underline">
        Continuer →
      </Link>
    </p>
  );
}
