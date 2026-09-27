import { MOT, TRACES } from "@/theme/logo";

// Logo du site. Ses couleurs viennent du thème (--logo-nuage, --logo-astre,
// --logo-mot) : il passe tout seul de la version jour à la version nuit.
// anime : l'étoile scintille et le nuage flotte (coupé si « réduire les animations »).
export default function Logo({
  mot = false,
  anime = false,
  className = "",
  titre = "Nuages",
}: {
  mot?: boolean;
  anime?: boolean;
  className?: string;
  titre?: string;
}) {
  const echelleMot = 0.52;
  const largeur = mot ? Math.ceil(72 + MOT.largeur * echelleMot + 4) : 64;
  const y = 40 - MOT.ligneDeBase * echelleMot;
  return (
    <svg
      viewBox={`0 0 ${largeur} 64`}
      className={`${anime ? "logo-anime" : ""} ${className}`}
      role="img"
      aria-label={titre}
    >
      <g transform={TRACES.decalage}>
        <path d={TRACES.lune} fill="var(--logo-astre)" />
        <path className="logo-etoile" d={TRACES.etoile} fill="var(--logo-astre)" />
        <g className="logo-nuage" fill="var(--logo-nuage)">
          <path d={TRACES.nuage} />
          {TRACES.bulles.map(([cx, cy, r]) => (
            <circle key={cx} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      </g>
      {mot && (
        <path
          transform={`translate(72 ${y.toFixed(2)}) scale(${echelleMot}) translate(${MOT.decalage[0]} ${MOT.decalage[1]})`}
          d={MOT.d}
          fill="var(--logo-mot)"
        />
      )}
    </svg>
  );
}
