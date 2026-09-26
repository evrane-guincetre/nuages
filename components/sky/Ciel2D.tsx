"use client";

import type { NuageResume } from "@/content/schema";
import Etiquette from "./Etiquette";

// Version de secours sans 3D : nuages en CSS qui flottent doucement
export default function Ciel2D({
  jour,
  autres,
  lus,
  graine,
  onChoisir,
}: {
  jour: NuageResume;
  autres: NuageResume[];
  lus: Set<string>;
  graine: number;
  onChoisir: (id: string) => void;
}) {
  return (
    <div className="absolute inset-0 overflow-y-auto px-4 pt-28 pb-36">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-10">
        <NuageCss nuage={jour} grand lu={lus.has(jour.id)} delai={0} onChoisir={onChoisir} key={`${jour.id}-${graine}`} />
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-10">
          {autres.map((n, i) => (
            <NuageCss
              key={`${n.id}-${graine}`}
              nuage={n}
              grand={false}
              lu={lus.has(n.id)}
              delai={i * 0.7}
              onChoisir={onChoisir}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function NuageCss({
  nuage,
  grand,
  lu,
  delai,
  onChoisir,
}: {
  nuage: NuageResume;
  grand: boolean;
  lu: boolean;
  delai: number;
  onChoisir: (id: string) => void;
}) {
  const w = grand ? 320 : 220;
  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: w,
        height: w * 0.55,
        animation: `flotte 7s ease-in-out ${-delai}s infinite alternate`,
      }}
    >
      <svg viewBox="0 0 200 110" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <filter id="flou-nuage">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <g
          filter="url(#flou-nuage)"
          fill={lu ? "color-mix(in srgb, var(--ciel-nuage) 80%, #ffd97a)" : "var(--ciel-nuage)"}
          opacity={0.92}
        >
          <ellipse cx="100" cy="72" rx="88" ry="28" />
          <circle cx="70" cy="55" r="32" />
          <circle cx="112" cy="44" r="40" />
          <circle cx="148" cy="62" r="26" />
        </g>
      </svg>
      <div className="relative translate-y-3">
        <Etiquette
          nuage={nuage}
          grand={grand}
          lu={lu}
          actif={false}
          onChoisir={() => onChoisir(nuage.id)}
          onSurvol={() => {}}
        />
      </div>
      <style>{`@keyframes flotte{from{transform:translateY(-6px)}to{transform:translateY(6px)}}`}</style>
    </div>
  );
}
