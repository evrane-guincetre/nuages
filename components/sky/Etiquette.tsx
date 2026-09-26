"use client";

import type { NuageResume } from "@/content/schema";
import { TYPE_INFO, dateCourte } from "@/lib/types";

export type StatutNuage = {
  lu: boolean;
  revoir: boolean; // révision due
  vuLe?: string; // date ISO de la dernière lecture
  favori: boolean;
};

// Titre et vignette d'un nuage : du vrai HTML posé par-dessus la scène 3D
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
  const info = TYPE_INFO[nuage.type];
  const surtitre = statut.revoir
    ? "↻ À revoir"
    : grand
      ? `Nuage du jour · ${info.label}`
      : info.label;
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
      className={`verre etiquette flex w-max items-center gap-2.5 rounded-full text-left transition-transform duration-300 select-none ${
        actif ? "scale-105" : ""
      } ${grand ? "py-1.5 pl-1.5 pr-5" : "py-1 pl-1 pr-3.5"}`}
      style={{
        touchAction: "none",
        pointerEvents: "auto",
        boxShadow: actif
          ? `0 0 0 2px ${info.teinte}66, var(--ombre)`
          : statut.revoir
            ? "0 0 0 2px #a78bfa88, var(--ombre)"
            : undefined,
      }}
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
        {statut.revoir ? (
          <span
            className="absolute -right-0.5 -bottom-0.5 grid h-4.5 w-4.5 place-items-center rounded-full bg-violet-300 text-[10px] text-violet-950 ring-2 ring-white"
            title="À revoir"
          >
            ↻
          </span>
        ) : statut.lu ? (
          <span
            className="absolute -right-0.5 -bottom-0.5 grid h-4.5 w-4.5 place-items-center rounded-full bg-amber-300 text-[10px] text-amber-900 ring-2 ring-white"
            title="Déjà lu"
          >
            ✓
          </span>
        ) : null}
        {statut.favori && (
          <span className="absolute -top-1 -left-1 text-[13px] drop-shadow" title="Favori">
            ★
          </span>
        )}
      </span>
      <span className="flex flex-col leading-tight">
        <span
          className={`${statut.revoir ? "text-violet-600 dark:text-violet-300" : "teinte-texte"} text-[10px] font-medium tracking-wider whitespace-nowrap uppercase`}
          style={statut.revoir ? undefined : { color: info.teinte }}
        >
          {surtitre}
        </span>
        <span
          className={`font-serif whitespace-nowrap text-[var(--encre)] ${grand ? "text-xl" : "text-[14px] sm:text-[15px]"}`}
        >
          {nuage.titre}
        </span>
        {statut.revoir && statut.vuLe && (
          <span className="text-[10px] whitespace-nowrap text-[var(--encre-douce)]">
            Vu pour la dernière fois le {dateCourte(statut.vuLe)}
          </span>
        )}
      </span>
    </button>
  );
}
