"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { TYPES, epoqueDe, type EpoqueNuage, type NuageResume, type NuageType, type Repere } from "@/content/schema";
import { TYPE_INFO } from "@/lib/types";
import { aReviser, useHydrate, useNuages } from "@/lib/store";
import { useMouvementReduit } from "@/lib/perf";
import { LIBELLE_EPOQUE, PLAGE_EPOQUE, SECTIONS_FRISE, ancreEpoque, entreesEpoque } from "@/lib/frise";
import TypeNuage from "@/components/ui/TypeNuage";
import { basculerLu } from "@/components/reader/CaseLu";
import { PastilleStatut } from "./Statut";

type Statut = "tous" | "lus" | "non-lus" | "a-revoir";

const CLE_POSITION = "nuages-frise-position";

// Petit nuage accroché à la ligne (couleur du type de sujet)
function Accroche({ teinte, lu, revoir }: { teinte: string; lu: boolean; revoir: boolean }) {
  return (
    <svg viewBox="0 0 32 22" className="h-[22px] w-[32px]" aria-hidden>
      <path
        d="M9 20h15a6 6 0 0 0 .6-12A8 8 0 0 0 9.3 7.2 6.4 6.4 0 0 0 9 20z"
        fill={teinte}
        stroke={revoir ? "var(--revoir)" : "var(--carte-bord)"}
        strokeWidth={revoir ? 1.6 : 1.2}
        strokeDasharray={revoir ? "3 2" : undefined}
      />
      {lu && <path d="M11.5 13.5l3 3 6-6.5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

// Une époque = bande de couleur + titre collé en haut + nuages, repères et siècles
function SectionEpoque({
  epoque,
  index,
  nuages,
  reperes,
  total,
  pret,
}: {
  epoque: EpoqueNuage;
  index: number;
  nuages: NuageResume[];
  reperes: Repere[];
  total: number;
  pret: boolean;
}) {
  const lus = useNuages((s) => s.lus);
  const revisions = useNuages((s) => s.revisions);
  const entrees = entreesEpoque(nuages, reperes);
  const nbLus = pret ? nuages.filter((n) => lus[n.id]).length : 0;
  let cote = 0;

  return (
    <section
      id={ancreEpoque(epoque)}
      data-epoque={epoque}
      className="frise-section relative pb-10"
      style={{ ["--bande" as string]: `var(--bande${index + 1})` }}
    >
      <div className="frise-bande" aria-hidden />
      <h2 className="frise-titre">
        <span className="font-serif text-[1.35rem] leading-none font-semibold sm:text-[1.5rem]">{LIBELLE_EPOQUE[epoque]}</span>
        <span className="text-[11.5px] text-[var(--encre-douce)] tabular-nums">
          {PLAGE_EPOQUE[epoque]} · {nuages.length} nuage{nuages.length > 1 ? "s" : ""}
          {pret && ` · ${nbLus} lu${nbLus > 1 ? "s" : ""}`}
        </span>
      </h2>

      {nuages.length === 0 && (
        <p className="frise-vide">{total ? "Aucun nuage ici pour ces filtres." : "Pas encore de nuage pour cette époque."}</p>
      )}

      <ol className="flex flex-col gap-3">
        {entrees.map((e, i) => {
          if (e.k === "siecle")
            return (
              <li key={`s${i}`} className="frise-siecle" aria-hidden>
                <span>{e.label}</span>
              </li>
            );
          if (e.k === "sans-date")
            return (
              <li key={`d${i}`} className="frise-siecle">
                <span>Sans date précise</span>
              </li>
            );
          if (e.k === "repere")
            return (
              <li key={`r${i}`} className="frise-repere">
                <span className="frise-repere-point" aria-hidden />
                <span className="frise-repere-texte">
                  <strong className="font-semibold tabular-nums">{e.r.date_affichee}</strong> · {e.r.texte}
                </span>
              </li>
            );
          const n = e.n;
          const lu = pret && !!lus[n.id];
          const revoir = pret && aReviser(revisions[n.id]);
          const droite = cote++ % 2 === 1;
          return (
            <li key={n.id} className={`frise-nuage apparait ${droite ? "frise-droite" : "frise-gauche"}`}>
              <span className="frise-accroche">
                <Accroche teinte={TYPE_INFO[n.type].teinte} lu={lu} revoir={revoir} />
              </span>
              <div className="frise-carte carte relative flex items-center gap-3 rounded-[var(--rayon-carte)] p-2 pr-12">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={n.vignette} alt="" loading="lazy" decoding="async" className="h-14 w-14 shrink-0 rounded-[14px] object-cover" />
                <Link
                  href={`/nuage/${n.id}/`}
                  onClick={() => {
                    try {
                      sessionStorage.setItem(CLE_POSITION, JSON.stringify({ y: window.scrollY, t: Date.now() }));
                    } catch {}
                  }}
                  className="min-w-0 flex-1 after:absolute after:inset-0 after:rounded-[var(--rayon-carte)] after:content-['']"
                >
                  <TypeNuage type={n.type} court />
                  <span className="block font-serif text-[1.18rem] leading-tight font-semibold">{n.titre}</span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--encre-douce)]">
                    {n.afficher_date && n.date_affichee && <span className="tabular-nums">{n.date_affichee}</span>}
                    <span className="frise-region">{n.region}</span>
                    {pret && (lu || revoir) && <PastilleStatut lu={lu} revoir={revoir} />}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => basculerLu(n.id)}
                  aria-pressed={lu}
                  aria-label={lu ? `Marquer « ${n.titre} » comme non lu` : `Marquer « ${n.titre} » comme lu`}
                  title={lu ? "Marquer comme non lu" : "Marquer comme lu"}
                  className="frise-coche"
                  data-coche={lu || undefined}
                >
                  ✓
                </button>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// « Époques » : une seule frise verticale et continue, de l'Antiquité à aujourd'hui,
// puis les nuages sans date. Chaque époque a son adresse (#antiquite…).
export default function Frise({ nuages, reperes }: { nuages: NuageResume[]; reperes: Repere[] }) {
  const pret = useHydrate();
  const reduit = useMouvementReduit();
  const lus = useNuages((s) => s.lus);
  const revisions = useNuages((s) => s.revisions);
  const [type, setType] = useState<NuageType | "">("");
  const [statut, setStatut] = useState<Statut>("tous");
  const [region, setRegion] = useState("");
  const [active, setActive] = useState<EpoqueNuage | null>(null);
  const [panneau, setPanneau] = useState(false); // filtres ouverts (téléphone)
  const barre = useRef<HTMLDivElement>(null);
  const pastilles = useRef<HTMLDivElement>(null);
  const racine = useRef<HTMLDivElement>(null);
  const place = useRef(false);

  const regions = useMemo(() => [...new Set(nuages.map((n) => n.region))].sort((a, b) => a.localeCompare(b, "fr")), [nuages]);

  const filtres = nuages.filter((n) => {
    if (type && n.type !== type) return false;
    if (region && n.region !== region) return false;
    if (pret && statut !== "tous") {
      const lu = !!lus[n.id];
      if (statut === "lus" && !lu) return false;
      if (statut === "non-lus" && lu) return false;
      if (statut === "a-revoir" && !aReviser(revisions[n.id])) return false;
    }
    return true;
  });
  const actifs = type || region || statut !== "tous";

  // Hauteur de la barre collée en haut : les titres d'époque se collent juste dessous
  useEffect(() => {
    const el = barre.current;
    if (!el) return;
    const obs = new ResizeObserver(() => racine.current?.style.setProperty("--frise-barre", `${el.offsetHeight}px`));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Position de départ : retour depuis un nuage, sinon l'époque de l'adresse (#antiquite)
  useEffect(() => {
    if (place.current) return;
    place.current = true;
    let retour: { y: number; t: number } | null = null;
    try {
      retour = JSON.parse(sessionStorage.getItem(CLE_POSITION) ?? "null");
      sessionStorage.removeItem(CLE_POSITION);
    } catch {}
    if (retour && Date.now() - retour.t < 30 * 60_000) {
      const y = retour.y;
      requestAnimationFrame(() => window.scrollTo(0, y));
      return;
    }
    const ancre = decodeURIComponent(window.location.hash.slice(1));
    if (ancre) requestAnimationFrame(() => document.getElementById(ancre)?.scrollIntoView({ block: "start" }));
  }, []);

  // Époque visible : mise en valeur dans les pastilles et dans l'adresse
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>(".frise-section")];
    const obs = new IntersectionObserver(
      (entrees) => {
        const visible = entrees.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.getAttribute("data-epoque") as EpoqueNuage);
      },
      { rootMargin: "-35% 0px -60% 0px" }
    );
    sections.forEach((s) => obs.observe(s));
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    const chemin = window.location.pathname + window.location.search;
    const url = window.scrollY < 40 ? chemin : `${chemin}#${ancreEpoque(active)}`;
    if (url !== chemin + window.location.hash) window.history.replaceState(window.history.state, "", url);
    const boite = pastilles.current;
    const p = boite?.querySelector<HTMLElement>(`[data-pastille="${ancreEpoque(active)}"]`);
    if (boite && p) boite.scrollTo({ left: p.offsetLeft - boite.clientWidth / 2 + p.clientWidth / 2, behavior: reduit ? "auto" : "smooth" });
  }, [active, reduit]);

  // Un filtre change la hauteur de la frise : on reste sur l'époque qu'on regardait
  const filtreInitial = useRef(true);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);
  useEffect(() => {
    if (filtreInitial.current) {
      filtreInitial.current = false;
      return;
    }
    const e = activeRef.current;
    if (e && window.scrollY > 40) document.getElementById(ancreEpoque(e))?.scrollIntoView({ block: "start" });
  }, [type, statut, region]);

  // Apparition douce des nuages pendant le défilement (rien si « réduire les animations »)
  useEffect(() => {
    const el = racine.current;
    if (!el || reduit) return;
    const obs = new IntersectionObserver(
      (entrees) =>
        entrees.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            obs.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -30px 0px" }
    );
    const items = el.querySelectorAll(".apparait:not(.visible)");
    // Ceux déjà à l'écran restent visibles tout de suite
    items.forEach((n) => {
      if (n.getBoundingClientRect().top < window.innerHeight) n.classList.add("visible");
      else obs.observe(n);
    });
    el.dataset.anime = "1";
    return () => obs.disconnect();
  }, [reduit, type, statut, region]);

  const aller = (cible: EpoqueNuage | "debut" | "fin") => {
    const comportement: ScrollBehavior = reduit ? "auto" : "smooth";
    if (cible === "debut") {
      window.scrollTo({ top: 0, behavior: comportement });
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      return;
    }
    const id = ancreEpoque(cible === "fin" ? "Contemporain" : cible);
    const el = document.getElementById(id);
    if (!el) return;
    if (cible === "fin") {
      const bas = el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight + 40;
      window.scrollTo({ top: Math.max(0, bas), behavior: comportement });
    } else el.scrollIntoView({ behavior: comportement, block: "start" });
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}#${id}`);
  };

  const puce = (actif: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-[13px] whitespace-nowrap transition ${actif ? "bouton-principal font-semibold" : "carte text-[var(--encre)]"}`;

  return (
    <div ref={racine} className="frise">
      {/* Barre collée en haut : époques, filtres, début / fin */}
      <div ref={barre} className="frise-barre">
        <nav ref={pastilles} className="flex gap-2 overflow-x-auto pb-1" aria-label="Époques">
          <button type="button" data-pastille="toutes" onClick={() => aller("debut")} className={puce(active === null)}>
            Toutes les époques
          </button>
          {SECTIONS_FRISE.map((e) => {
            const n = filtres.filter((x) => x.epoque === e).length;
            return (
              <button
                key={e}
                type="button"
                data-pastille={ancreEpoque(e)}
                onClick={() => aller(e)}
                aria-current={active === e ? "location" : undefined}
                className={puce(active === e)}
              >
                {LIBELLE_EPOQUE[e]} <span className="opacity-60">· {n}</span>
              </button>
            );
          })}
        </nav>
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPanneau((o) => !o)}
            aria-expanded={panneau}
            aria-controls="frise-filtres"
            className="frise-saut md:!hidden"
          >
            Filtres{actifs ? ` · ${[type, region, statut !== "tous"].filter(Boolean).length}` : ""} {panneau ? "▴" : "▾"}
          </button>
          <div id="frise-filtres" className={`frise-filtres ${panneau ? "ouvert" : ""}`}>
            <select value={type} onChange={(e) => setType(e.target.value as NuageType | "")} aria-label="Type de nuage" className="champ frise-choix">
              <option value="">Tous les types</option>
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {TYPE_INFO[t].pluriel}
                </option>
              ))}
            </select>
            <select value={statut} onChange={(e) => setStatut(e.target.value as Statut)} aria-label="Statut de lecture" className="champ frise-choix">
              <option value="tous">Lus et pas lus</option>
              <option value="lus">Lus</option>
              <option value="non-lus">Pas lus</option>
              <option value="a-revoir">À revoir</option>
            </select>
            <select value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Région" className="champ frise-choix">
              <option value="">Toutes les régions</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            {actifs && (
              <button
                type="button"
                onClick={() => {
                  setType("");
                  setStatut("tous");
                  setRegion("");
                }}
                className="text-[12.5px] text-[var(--encre-douce)] underline underline-offset-2"
              >
                Effacer
              </button>
            )}
          </div>
          <span className="ml-auto flex shrink-0 gap-1.5 self-start">
            <button type="button" onClick={() => aller("debut")} className="frise-saut" aria-label="Aller au début de la frise">
              ↑ Début
            </button>
            <button type="button" onClick={() => aller("fin")} className="frise-saut" aria-label="Aller à aujourd'hui, à la fin de la frise">
              Aujourd&apos;hui ↓
            </button>
          </span>
        </div>
      </div>

      <div className="frise-corps relative">
        <div className="frise-ligne" aria-hidden />
        {SECTIONS_FRISE.map((e, i) => (
          <SectionEpoque
            key={e}
            epoque={e}
            index={i}
            nuages={filtres.filter((n) => n.epoque === e)}
            reperes={e === "Intemporel" ? [] : reperes.filter((r) => epoqueDe(r.annee) === e)}
            total={nuages.filter((n) => n.epoque === e).length}
            pret={pret}
          />
        ))}
      </div>

      {/* Sources des repères historiques, comme pour chaque nuage */}
      <details className="carte mt-4 rounded-[var(--rayon-carte)] p-4 text-[13px]">
        <summary className="cursor-pointer font-semibold">Sources des repères historiques ({reperes.length})</summary>
        <ul className="mt-3 flex flex-col gap-1.5 text-[var(--encre-douce)]">
          {reperes.map((r) => (
            <li key={`${r.annee}-${r.texte}`}>
              <span className="tabular-nums">{r.date_affichee}</span> · {r.texte} :{" "}
              <a href={r.source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {r.source.site}
              </a>{" "}
              ({r.source.sert_a}, consulté le {r.source.consulte_le.split("-").reverse().join("/")})
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
