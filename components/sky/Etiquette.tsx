"use client";

import type { NuageResume } from "@/content/schema";
import { TYPE_INFO, dateCourte } from "@/lib/types";
import TypeNuage from "@/components/ui/TypeNuage";

export type StatutNuage = {
  lu: boolean;
  revoir: boolean; // révision due
  vuLe?: string; // date ISO de la dernière lecture
  favori: boolean;
};

// Silhouettes de nuage (SVG). Tailles fixes : le texte s'adapte à l'intérieur.
const FORME_PETIT = {
  vb: "0 0 208 118",
  d: "M40 112C18 112 6 96 11 79 15 64 29 58 42 60 43 40 61 27 82 31 92 13 120 8 138 24 150 17 173 23 177 45 195 47 204 63 201 80 198 99 184 112 166 112Z",
};
const FORME_JOUR = {
  vb: "0 0 340 196",
  d: "M52 188C22 188 6 166 13 142 19 121 40 110 62 114 63 80 94 58 126 66 142 32 186 22 214 46 232 36 262 44 272 72 302 70 328 94 330 124 334 160 312 188 280 188Z",
};

// Titre et informations d'un nuage : du vrai HTML en forme de nuage, posé sur la
// scène 3D (ou seul dans la version 2D).
export default function Etiquette({
  nuage,
  grand,
  statut,
  actif,
  onChoisir,
  onSurvol,
  onMenu,
  onAppui,
}: {
  nuage: NuageResume;
  grand: boolean;
  statut: StatutNuage;
  actif: boolean;
  onChoisir: () => void;
  onSurvol: (v: boolean) => void;
  onMenu: (x: number, y: number) => void;
  onAppui: (e: React.PointerEvent) => void;
}) {
  const forme = grand ? FORME_JOUR : FORME_PETIT;
  // Le titre doit toujours tenir en entier dans la forme : la taille baisse avec sa longueur.
  const n = nuage.titre.length;
  const taillePetit =
    n <= 18 ? "text-[17.5px] sm:text-[19px]" : n <= 26 ? "text-[15px] sm:text-[16px]" : n <= 34 ? "text-[13.5px] sm:text-[14.5px]" : "text-[12.5px] sm:text-[13.5px]";
  const tailleGrand =
    n <= 16 ? "text-[1.55rem] sm:text-[1.75rem]" : n <= 26 ? "text-[1.3rem] sm:text-[1.45rem]" : "text-[1.1rem] sm:text-[1.25rem]";
  const classes = [
    "etiquette relative block text-center transition-[transform,filter] duration-300",
    grand
      ? "h-[172px] w-[300px] sm:h-[196px] sm:w-[340px] xl:h-[224px] xl:w-[390px]"
      : "h-[104px] w-[184px] sm:h-[114px] sm:w-[202px] xl:h-[128px] xl:w-[226px]",
    actif ? "scale-[1.06] brightness-[1.04]" : "",
    statut.revoir ? "forme-revoir" : "",
  ].join(" ");

  return (
    <button
      type="button"
      data-etiquette
      onClick={onChoisir}
      onPointerEnter={(e) => e.pointerType === "mouse" && onSurvol(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onSurvol(false)}
      onPointerDown={onAppui}
      onContextMenu={(e) => {
        e.preventDefault();
        onMenu(e.clientX, e.clientY);
      }}
      onFocus={() => onSurvol(true)}
      onBlur={() => onSurvol(false)}
      aria-label={`${grand ? "Nuage du jour : " : ""}${nuage.titre} (${TYPE_INFO[nuage.type].label})${statut.revoir ? ", à revoir" : statut.lu ? ", déjà lu" : ""}`}
      className={classes}
      style={{
        touchAction: "none",
        pointerEvents: "auto",
        filter: grand
          ? "drop-shadow(0 0 28px var(--nuage-jour-halo))"
          : "drop-shadow(0 10px 14px var(--nuage-ombre))",
      }}
    >
      <svg viewBox={forme.vb} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <path
          d={forme.d}
          className="forme"
          fill={grand ? "var(--nuage-jour-fond)" : statut.revoir ? "var(--revoir-forme)" : "var(--nuage-fond)"}
          stroke={grand ? "transparent" : statut.revoir ? "var(--revoir)" : "var(--nuage-contour)"}
          strokeWidth={1.2}
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <span
        className={`absolute inset-x-[9%] flex flex-col items-center justify-center gap-0.5 leading-tight ${
          grand ? "top-[30%] bottom-[7%]" : "top-[33%] bottom-[8%]"
        }`}
      >
        {grand ? (
          <>
            <span
              className="surtitre rounded-full px-2.5 py-[3px] !text-[9.5px]"
              style={{ background: "var(--badge-jour-fond)", color: "var(--badge-jour-texte)" }}
            >
              <span className="nuit-seulement">✦ </span>Nuage du jour<span className="nuit-seulement"> ✦</span>
            </span>
            <span data-titre className={`mt-1 font-serif font-bold leading-[1.1] ${tailleGrand}`} style={{ color: "var(--nuage-jour-texte)" }}>
              {nuage.titre}
            </span>
            <span className={`${n > 26 ? "line-clamp-1" : "line-clamp-2"} text-[12px] leading-snug opacity-80`} style={{ color: "var(--nuage-jour-texte)" }}>
              {nuage.accroche}
            </span>
            <span className="mt-0.5 text-[10.5px] opacity-70" style={{ color: "var(--nuage-jour-texte)" }}>
              {TYPE_INFO[nuage.type].label} · 1 min
              {statut.lu && " · ✓ Lu"}
            </span>
          </>
        ) : (
          <>
            {statut.revoir ? (
              <span className="surtitre !text-[9.5px]" style={{ color: "var(--revoir)" }}>
                À revoir
              </span>
            ) : (
              <TypeNuage type={nuage.type} court suffixe={statut.lu ? "Lu" : undefined} className="!text-[9.5px]" />
            )}
            <span
              data-titre
              className={`font-serif font-semibold leading-[1.15] ${taillePetit}`}
              style={{ color: "var(--nuage-texte)" }}
            >
              {statut.favori && <span className="mr-1 text-[0.8em]" style={{ color: "var(--accent)" }}>★</span>}
              {nuage.titre}
            </span>
            {statut.revoir && statut.vuLe && (
              <span className="text-[9.5px] opacity-80" style={{ color: "var(--revoir)" }}>
                vu le {dateCourte(statut.vuLe)}
              </span>
            )}
          </>
        )}
      </span>
    </button>
  );
}
