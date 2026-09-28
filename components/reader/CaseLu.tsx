"use client";

import { aReviser, serie, useHydrate, useNuages } from "@/lib/store";
import { dateCourte } from "@/lib/types";
import { annoncer } from "@/components/ui/Annonce";
import { lancerConfettis } from "@/components/ui/Confettis";

// Coche ou décoche « lu » (utilisé par la case, les menus et la frise)
export function basculerLu(id: string) {
  const s = useNuages.getState();
  if (s.lus[id]) {
    s.marquerNonLu(id);
    annoncer("Marqué comme non lu");
    return;
  }
  const { nouveauJour } = s.marquerLu(id);
  if (nouveauJour) {
    const n = serie(useNuages.getState().jours);
    lancerConfettis(n > 1 ? `Série : ${n} jours d'affilée ☁︎` : "Premier nuage du jour ☁︎");
  } else annoncer("Marqué comme lu ✓");
}

// Nuage lu et arrivé à l'échéance de sa révision : la relecture fait avancer la révision
export function marquerRelu(id: string) {
  const { nouveauJour } = useNuages.getState().marquerLu(id);
  if (nouveauJour) lancerConfettis("Nuage revu ☁︎");
  else annoncer("Relecture enregistrée ✓");
}

// Case « J'ai lu ce nuage » : sous le texte « 1 minute » et avant les sources
export default function CaseLu({ id, className = "" }: { id: string; className?: string }) {
  const pret = useHydrate();
  const lu = useNuages((s) => s.lus[id]);
  const revision = useNuages((s) => s.revisions[id]);
  const coche = pret && !!lu;
  const revoir = pret && !!lu && aReviser(revision);

  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={coche}
        onClick={() => basculerLu(id)}
        className="case-lu flex min-h-[48px] items-center gap-3 rounded-full py-2 pr-5 pl-2.5 text-[15px] font-semibold transition"
        data-coche={coche || undefined}
      >
        <span className="case-lu-boite grid h-7 w-7 shrink-0 place-items-center rounded-full" aria-hidden>
          {coche && (
            <svg viewBox="0 0 16 16" className="h-4 w-4">
              <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </span>
        J&apos;ai lu ce nuage
      </button>
      {coche && (
        <span className="text-[12px] text-[var(--encre-douce)]">
          {revoir ? (
            <>
              À revoir aujourd&apos;hui ·{" "}
              <button type="button" onClick={() => marquerRelu(id)} className="font-semibold text-[var(--encre)] underline underline-offset-2">
                Je l&apos;ai relu
              </button>
            </>
          ) : (
            `Lu le ${dateCourte(lu)}`
          )}
        </span>
      )}
    </div>
  );
}
