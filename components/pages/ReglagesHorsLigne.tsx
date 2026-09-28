"use client";

import { useEffect } from "react";
import { useNuages } from "@/lib/store";
import { formatOctets, libererEspace, mesurer, toutTelecharger, useEnLigne, useHorsLigne } from "@/lib/horsligne";
import { annoncer } from "@/components/ui/Annonce";

// Réglages > Hors ligne : ce qui est disponible sans connexion, et les boutons pour le gérer
export default function ReglagesHorsLigne() {
  const textes = useNuages((s) => s.reglages.horsLigne === "textes");
  const { disponibles, total, octets, enCours, faits, aFaire } = useHorsLigne();
  const enLigne = useEnLigne();
  const pris = typeof window !== "undefined" && "caches" in window && "serviceWorker" in navigator;

  useEffect(() => {
    mesurer(textes);
  }, [textes]);

  const telecharger = async () => {
    if (!enLigne) return annoncer("Il faut une connexion pour télécharger");
    const ok = await toutTelecharger(textes);
    annoncer(ok ? "Tout est disponible hors ligne ✓" : "Téléchargement incomplet : réessaie avec une connexion");
  };

  const liberer = async () => {
    await libererEspace(textes);
    annoncer("Grandes images supprimées : les textes restent disponibles");
  };

  const changer = (h: "complet" | "textes") => useNuages.getState().changerReglages({ horsLigne: h });

  if (!pris) return <p className="text-sm text-[var(--encre-douce)]">Ce navigateur ne permet pas la lecture hors ligne.</p>;

  return (
    <>
      <p className="text-[15px]">
        Disponible hors ligne : <strong>{disponibles ?? "…"}</strong> / {total || "…"} nuages
        {octets !== null && (
          <>
            {" "}
            · place utilisée : <strong>{formatOctets(octets)}</strong>
          </>
        )}
      </p>
      {enCours && (
        <div className="flex flex-col gap-1">
          <div className="h-[5px] overflow-hidden rounded-full" style={{ background: "var(--champ-bord)" }}>
            <div className="h-full rounded-full" style={{ width: `${aFaire ? (faits / aFaire) * 100 : 0}%`, background: "var(--accent)" }} />
          </div>
          <span className="text-xs text-[var(--encre-douce)] tabular-nums">
            Téléchargement… {faits} / {aFaire}
          </span>
        </div>
      )}
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Pour le hors ligne, garder</legend>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["complet", "Textes et images"],
              ["textes", "Textes seulement"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              aria-pressed={(v === "textes") === textes}
              onClick={() => changer(v)}
              className={`bouton !px-4 !text-[14px] ${(v === "textes") === textes ? "bouton-principal" : "bouton-secondaire"}`}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={telecharger} disabled={enCours} className="bouton bouton-principal !text-[14px] disabled:opacity-60">
          Tout télécharger pour le hors ligne
        </button>
        <button type="button" onClick={liberer} disabled={enCours} className="bouton bouton-secondaire !text-[14px] disabled:opacity-60">
          Libérer l&apos;espace
        </button>
      </div>
      <p className="text-sm text-[var(--encre-douce)]">
        Les textes, quiz, sources et glossaires de tous les nuages sont gardés dès la première visite ; les grandes images se
        téléchargent ensuite en arrière-plan. « Libérer l&apos;espace » supprime ces images : les textes restent
        lisibles. Tes notes, ta progression et tes réglages ne sont jamais effacés. Les vidéos demandent une connexion.
      </p>
    </>
  );
}
