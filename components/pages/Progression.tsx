"use client";

import Link from "next/link";
import { EPOQUES, TYPES, type NuageResume } from "@/content/schema";
import { TYPE_INFO, dateCourte } from "@/lib/types";
import { aReviser, serie, useHydrate, useNuages } from "@/lib/store";
import { ajouterJours, aujourdhui, ecartJours } from "@/lib/jour";
import { Barre } from "./ListeCategories";

function meilleureSerie(jours: string[]): number {
  const tries = [...new Set(jours)].sort();
  let max = 0;
  let cours = 0;
  tries.forEach((j, i) => {
    cours = i > 0 && ecartJours(tries[i - 1], j) === 1 ? cours + 1 : 1;
    max = Math.max(max, cours);
  });
  return max;
}

function Tuile({ valeur, label, detail }: { valeur: React.ReactNode; label: string; detail?: string }) {
  return (
    <div className="carte flex flex-col rounded-[var(--rayon-carte)] p-4">
      <span className="font-serif text-4xl leading-none font-semibold tabular-nums [font-variant-numeric:lining-nums]">{valeur}</span>
      <span className="mt-2 text-sm font-medium">{label}</span>
      {detail && <span className="text-xs text-[var(--encre-douce)]">{detail}</span>}
    </div>
  );
}

export default function Progression({ nuages }: { nuages: NuageResume[] }) {
  const pret = useHydrate();
  const lusStock = useNuages((s) => s.lus);
  const ouverts = useNuages((s) => s.ouverts);
  const quiz = useNuages((s) => s.quiz);
  const revisions = useNuages((s) => s.revisions);
  const jours = useNuages((s) => s.jours);
  if (!pret) return null;

  const auj = aujourdhui();
  const lus = nuages.filter((n) => lusStock[n.id]);
  const quizFaits = Object.values(quiz);
  const quizReussis = quizFaits.filter((q) => q.meilleur === q.total);
  const epoquesLues = new Set(lus.map((n) => n.epoque).filter((e) => e !== "Intemporel"));
  const epoquesDispo = EPOQUES.filter((e) => nuages.some((n) => n.epoque === e));
  const totalOuvertures = Object.values(ouverts).reduce((t, o) => t + o.fois, 0);
  const dus = nuages.filter((n) => aReviser(revisions[n.id], auj));
  const aVenir = nuages
    .filter((n) => revisions[n.id] && !aReviser(revisions[n.id], auj))
    .sort((a, b) => revisions[a.id].prochaine.localeCompare(revisions[b.id].prochaine))
    .slice(0, 5);

  // Calendrier des 12 dernières semaines (colonnes = semaines, lignes = jours)
  const actifs = new Set(jours);
  const debut = ajouterJours(auj, -(7 * 12 - 1));
  const cases = Array.from({ length: 7 * 12 }, (_, i) => ajouterJours(debut, i));

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tuile valeur={serie(jours)} label="jours d'affilée" detail={`Record : ${meilleureSerie(jours)}`} />
        <Tuile valeur={`${lus.length}/${nuages.length}`} label="nuages lus" detail={`${totalOuvertures} ouverture${totalOuvertures > 1 ? "s" : ""} en tout`} />
        <Tuile valeur={quizReussis.length} label="quiz réussis" detail={`sur ${quizFaits.length} tenté${quizFaits.length > 1 ? "s" : ""}`} />
        <Tuile valeur={`${epoquesLues.size}/${epoquesDispo.length}`} label="époques explorées" />
      </div>

      <section className="carte rounded-[var(--rayon-carte)] p-5">
        <h2 className="mb-3 font-serif text-[1.4rem] font-semibold">Ces 12 dernières semaines</h2>
        <p className="mb-3 text-xs text-[var(--encre-douce)]">Chaque case est un jour ; case colorée = au moins un nuage marqué comme lu.</p>
        <div className="grid w-max grid-flow-col gap-1" style={{ gridTemplateRows: "repeat(7, 16px)", gridTemplateColumns: "repeat(12, 16px)" }}>
          {cases.map((j) => (
            <span
              key={j}
              title={dateCourte(j)}
              className="rounded-[4px]"
              style={{ background: actifs.has(j) ? "var(--accent)" : "var(--champ-bord)", outline: j === auj ? "2px solid var(--encre-douce)" : undefined }}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-[1.7rem] font-semibold">Époques explorées</h2>
        <div className="flex flex-wrap gap-2">
          {EPOQUES.map((e) => (
            <span
              key={e}
              className={`badge !px-3.5 !py-1.5 !text-sm ${epoquesLues.has(e) ? "!font-semibold" : "!text-[var(--encre-douce)]"}`}
              style={epoquesLues.has(e) ? { background: "var(--bouton-fond)", color: "var(--bouton-texte)", borderColor: "var(--bouton-fond)" } : undefined}
            >
              {epoquesLues.has(e) ? "✓ " : ""}
              {e}
            </span>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-[1.7rem] font-semibold">Par type de sujet</h2>
        <div className="carte flex flex-col gap-3 rounded-[var(--rayon-carte)] p-5">
          {TYPES.map((t) => {
            const tous = nuages.filter((n) => n.type === t);
            const l = tous.filter((n) => lusStock[n.id]).length;
            return (
              <div key={t} className="flex flex-col gap-1">
                <span className="flex justify-between text-sm">
                  <span>{TYPE_INFO[t].pluriel}</span>
                  <span className="text-[var(--encre-douce)] tabular-nums">
                    {l} / {tous.length}
                  </span>
                </span>
                <Barre valeur={l} total={tous.length} teinte={TYPE_INFO[t].teinte} />
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-serif text-[1.7rem] font-semibold">Révisions</h2>
        <div className="carte rounded-[var(--rayon-carte)] p-5 text-[15px]">
          {dus.length ? (
            <p>
              À revoir aujourd&apos;hui :{" "}
              {dus.map((n, i) => (
                <span key={n.id}>
                  {i > 0 && ", "}
                  <Link href={`/nuage/${n.id}/`} className="underline underline-offset-4">
                    {n.titre}
                  </Link>
                </span>
              ))}
            </p>
          ) : (
            <p className="text-[var(--encre-douce)]">Rien à revoir aujourd&apos;hui.</p>
          )}
          {aVenir.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1 text-sm text-[var(--encre-douce)]">
              {aVenir.map((n) => (
                <li key={n.id}>
                  {n.titre} — le {dateCourte(revisions[n.id].prochaine)}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
