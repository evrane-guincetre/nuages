"use client";

import type { NuageResume } from "@/content/schema";
import { TYPE_INFO } from "@/lib/types";

// Titre et vignette d'un nuage : du vrai HTML posé par-dessus la scène 3D
export default function Etiquette({
  nuage,
  grand,
  lu,
  actif,
  onChoisir,
  onSurvol,
}: {
  nuage: NuageResume;
  grand: boolean;
  lu: boolean;
  actif: boolean;
  onChoisir: () => void;
  onSurvol: (v: boolean) => void;
}) {
  const info = TYPE_INFO[nuage.type];
  return (
    <button
      type="button"
      data-etiquette
      onClick={onChoisir}
      onPointerEnter={(e) => e.pointerType === "mouse" && onSurvol(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onSurvol(false)}
      onFocus={() => onSurvol(true)}
      onBlur={() => onSurvol(false)}
      className={`verre flex w-max items-center gap-2.5 rounded-full text-left transition-transform duration-300 select-none ${
        actif ? "scale-105" : ""
      } ${grand ? "py-1.5 pl-1.5 pr-5" : "py-1 pl-1 pr-3.5"}`}
      style={{ touchAction: "none", boxShadow: actif ? `0 0 0 2px ${info.teinte}66, var(--ombre)` : undefined }}
    >
      <span className="relative shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={nuage.vignette}
          alt=""
          draggable={false}
          loading="lazy"
          className={`rounded-full object-cover ${grand ? "h-14 w-14" : "h-9 w-9 sm:h-10 sm:w-10"}`}
        />
        {lu && (
          <span
            className="absolute -right-0.5 -bottom-0.5 grid h-4.5 w-4.5 place-items-center rounded-full bg-amber-300 text-[10px] text-amber-900 ring-2 ring-white"
            title="Déjà lu"
          >
            ✓
          </span>
        )}
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className="teinte-texte text-[10px] font-medium tracking-wider whitespace-nowrap uppercase"
          style={{ color: info.teinte }}
        >
          {grand ? `Nuage du jour · ${info.label}` : info.label}
        </span>
        <span
          className={`font-serif whitespace-nowrap text-[var(--encre)] ${grand ? "text-xl" : "text-[14px] sm:text-[15px]"}`}
        >
          {nuage.titre}
        </span>
      </span>
    </button>
  );
}
