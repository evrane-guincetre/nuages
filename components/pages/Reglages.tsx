"use client";

import { useRef, useState } from "react";
import { TYPES, type NuageResume, type NuageType } from "@/content/schema";
import { TYPE_INFO } from "@/lib/types";
import { ECHELLES_TEXTE } from "@/lib/ciel";
import { REGLAGES_DEFAUT, useHydrate, useNuages, type Donnees, type Reglages as TReglages } from "@/lib/store";
import { aujourdhui, indexDuJour } from "@/lib/jour";
import { telecharger } from "@/lib/fichier";
import { partagerApp } from "@/lib/partage";
import { annoncer } from "@/components/ui/Annonce";
import { IconePartager } from "@/components/ui/Icones";
import Logo from "@/components/ui/Logo";
import ReglagesHorsLigne from "./ReglagesHorsLigne";
import { CarteMiseAJour } from "@/components/ui/QuoiDeNeuf";
import { MISES_A_JOUR, VERSION_ACTUELLE } from "@/lib/changelog";

function Section({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section className="carte rounded-[var(--rayon-carte)] p-5 sm:p-6">
      <h2 className="mb-4 font-serif text-[1.7rem] font-semibold">{titre}</h2>
      <div className="flex flex-col gap-5">{children}</div>
    </section>
  );
}

function Choix<T extends string>({
  label,
  valeur,
  options,
  onChange,
}: {
  label: string;
  valeur: T;
  options: { v: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.v}
            type="button"
            aria-pressed={valeur === o.v}
            onClick={() => onChange(o.v)}
            className={`bouton !px-4 !text-[14px] ${valeur === o.v ? "bouton-principal" : "bouton-secondaire"}`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Reglages({ nuages }: { nuages: NuageResume[] }) {
  const pret = useHydrate();
  const r = useNuages((s) => s.reglages);
  const lus = useNuages((s) => s.lus);
  const masques = useNuages((s) => s.masques);
  const { changerReglages, demasquer, reinitialiserProgression, restaurer } = useNuages.getState();
  const [confirmer, setConfirmer] = useState(false);
  const fichier = useRef<HTMLInputElement>(null);
  if (!pret) return null;

  const changer = (p: Partial<TReglages>) => {
    changerReglages(p);
    window.__ciel?.(); // ciel, taille du texte et animations s'appliquent tout de suite
  };

  const jamaisLus = nuages.filter((n) => !lus[n.id]).length;
  const n = nuages.length;
  const position = ((indexDuJour() % n) + n) % n; // rang du nuage du jour dans l'ordre fixé
  const joursRestants = n - 1 - position;

  const basculerType = (t: NuageType) => {
    const suite = r.types.includes(t) ? r.types.filter((x) => x !== t) : [...r.types, t];
    if (!suite.length) return annoncer("Garde au moins un type de sujet");
    changer({ types: suite });
  };

  const exporterTout = () => {
    const { ouverts, lus, quiz, revisions, favoris, masques, notes, jours, reglages } = useNuages.getState();
    const donnees: Donnees = { ouverts, lus, quiz, revisions, favoris, masques, notes, jours, reglages };
    telecharger(`nuages-sauvegarde-${aujourdhui()}.json`, JSON.stringify({ app: "nuages", version: 3, donnees }, null, 2), "application/json");
  };

  const importerTout = async (f: File) => {
    try {
      const data = JSON.parse(await f.text());
      const d = data?.donnees ?? data?.state;
      if (!d || typeof d !== "object" || !("lectures" in d || "lus" in d || "notes" in d)) throw new Error();
      restaurer(d);
      window.__ciel?.();
      annoncer("Sauvegarde restaurée ✓");
    } catch {
      annoncer("Ce fichier n'est pas une sauvegarde de Nuages");
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <Section titre="Ciel">
        <Choix
          label="Couleur du ciel"
          valeur={r.ciel}
          onChange={(ciel) => changer({ ciel })}
          options={[
            { v: "auto", label: "Selon l'heure" },
            { v: "aube", label: "Aube" },
            { v: "jour", label: "Jour" },
            { v: "couchant", label: "Coucher de soleil" },
            { v: "nuit", label: "Nuit" },
          ]}
        />
      </Section>

      <Section titre="Affichage">
        <Choix
          label="Ciel de l'accueil"
          valeur={r.affichage}
          onChange={(affichage) => changer({ affichage })}
          options={[
            { v: "auto", label: "Automatique" },
            { v: "3d", label: "3D" },
            { v: "2d", label: "2D simple" },
          ]}
        />
        <Choix
          label="Animations"
          valeur={r.animations}
          onChange={(animations) => changer({ animations })}
          options={[
            { v: "systeme", label: "Comme le système" },
            { v: "reduites", label: "Réduites" },
          ]}
        />
      </Section>

      <Section titre="Lecture">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">Taille du texte</span>
          <input
            type="range"
            min={0}
            max={ECHELLES_TEXTE.length - 1}
            value={r.texte}
            onChange={(e) => changer({ texte: Number(e.target.value) })}
            className="accent-[var(--accent)]"
          />
          <span className="lecture rounded-[var(--rayon-moyen)] p-4" style={{ background: "var(--champ-fond)" }}>
            « Une vie sans examen ne vaut pas d&apos;être vécue. »
          </span>
        </label>
      </Section>

      <Section titre="Accueil">
        <label className="flex flex-col gap-2">
          <span className="flex justify-between text-sm font-medium">
            <span>Nombre de nuages dans le ciel</span>
            <span className="tabular-nums">{r.nombre}</span>
          </span>
          <input
            type="range"
            min={4}
            max={10}
            value={r.nombre}
            onChange={(e) => changer({ nombre: Number(e.target.value) })}
            className="accent-[var(--accent)]"
          />
          <span className="text-xs text-[var(--encre-douce)]">Nuage du jour compris.</span>
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Types de sujets proposés</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {TYPES.map((t) => (
              <label key={t} className="flex min-h-[44px] items-center gap-3 rounded-[var(--rayon-moyen)] px-3 text-sm" style={{ background: "var(--champ-fond)" }}>
                <input type="checkbox" checked={r.types.includes(t)} onChange={() => basculerType(t)} className="h-4 w-4 accent-[var(--accent)]" />
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: TYPE_INFO[t].teinte }} />
                {TYPE_INFO[t].pluriel}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={r.revisions}
            onChange={(e) => changer({ revisions: e.target.checked })}
            className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
          />
          <span>
            <span className="font-medium">Révisions</span>
            <span className="block text-[var(--encre-douce)]">
              Les nuages lus reviennent dans le ciel après 3 jours, 1 semaine, 1 mois puis 3 mois (1 ou 2 à la fois au
              plus). Un quiz raté fait recommencer au délai le plus court.
            </span>
          </span>
        </label>
        {masques.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">Sujets que tu ne veux plus voir</p>
            <ul className="flex flex-wrap gap-2">
              {masques.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => demasquer(id)}
                    className="bouton bouton-secondaire !text-[13px]"
                    title="Proposer à nouveau"
                  >
                    {nuages.find((x) => x.id === id)?.titre ?? id} · rétablir
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Section>

      <Section titre="Hors ligne">
        <ReglagesHorsLigne />
      </Section>

      <Section titre="Contenu">
        <ul className="flex flex-col gap-2 text-[15px]">
          <li>
            <strong>{jamaisLus}</strong> nuage{jamaisLus > 1 ? "s" : ""} encore jamais lu{jamaisLus > 1 ? "s" : ""} sur {n}.
          </li>
          <li>
            Le nuage du jour change chaque jour à minuit (heure de Paris), dans un ordre fixé à l&apos;avance. Avec {n}{" "}
            nuages, il reste <strong>{joursRestants}</strong> jour{joursRestants > 1 ? "s" : ""} avant que la liste
            recommence au début. Chaque nouveau lot de nuages allonge ce cycle.
          </li>
        </ul>
      </Section>

      <Section titre="Mes données">
        <p className="text-sm text-[var(--encre-douce)]">
          Tout est gardé sur cet appareil uniquement (historique, notes, favoris, réglages). Exporte une sauvegarde pour
          la retrouver sur un autre téléphone.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exporterTout} className="bouton bouton-secondaire">
            ⤓ Exporter une sauvegarde
          </button>
          <button type="button" onClick={() => fichier.current?.click()} className="bouton bouton-secondaire">
            ⤒ Restaurer une sauvegarde
          </button>
          <input
            ref={fichier}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importerTout(f);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => changer({ ...REGLAGES_DEFAUT })}
            className="bouton text-[var(--encre-douce)] underline underline-offset-4"
          >
            Réglages par défaut
          </button>
        </div>
        {!confirmer ? (
          <button
            type="button"
            onClick={() => setConfirmer(true)}
            className="bouton w-max"
            style={{ background: "var(--erreur-fond)", color: "var(--erreur)", border: "1px solid var(--erreur)" }}
          >
            Réinitialiser ma progression…
          </button>
        ) : (
          <div className="rounded-[var(--rayon-moyen)] p-4 text-sm" style={{ background: "var(--erreur-fond)", border: "1px solid var(--erreur)" }}>
            <p>
              Effacer l&apos;historique de lecture, les résultats des quiz, les révisions et la série de jours ? Tes notes,
              favoris et réglages sont gardés. Cette action est définitive.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  reinitialiserProgression();
                  setConfirmer(false);
                  annoncer("Progression remise à zéro");
                }}
                className="bouton"
                style={{ background: "var(--erreur)", color: "var(--accent-texte)" }}
              >
                Oui, tout effacer
              </button>
              <button type="button" onClick={() => setConfirmer(false)} className="bouton underline">
                Annuler
              </button>
            </div>
          </div>
        )}
      </Section>

      <Section titre="À propos">
        <Logo mot anime className="h-16 w-auto self-start" />
        <button type="button" onClick={partagerApp} className="bouton bouton-secondaire w-max">
          <IconePartager /> Partager Nuages
        </button>
        <div className="lecture flex flex-col gap-3 !text-[17px]">
          <p>
            <strong>Nuages</strong> t&apos;apprend chaque jour quelque chose en culture générale, surtout en philosophie :
            un penseur, un concept, un livre, une grande question ou une expérience de pensée.
          </p>
          <p>
            Tous les textes sont écrits à l&apos;avance, sans intelligence artificielle sur le site. Chaque nuage
            s&apos;appuie sur au moins deux sources fiables et indépendantes (Stanford Encyclopedia of Philosophy, Internet
            Encyclopedia of Philosophy, textes originaux, encyclopédies, sites universitaires…), réellement consultées.
            Une information qu&apos;aucune source ne confirme est retirée. Les sources sont listées à la fin de chaque
            nuage, avec la date de vérification.
          </p>
          <p>
            Les images viennent de Wikimedia Commons, sous licence libre ou du domaine public, avec leurs crédits ; quelques
            schémas sont dessinés pour Nuages. Les
            vidéos sont intégrées depuis YouTube en mode sans cookies et ne se chargent que si tu les lances.
          </p>
        </div>
      </Section>

      <Section titre="Historique des mises à jour">
        <ol className="flex flex-col gap-6">
          {MISES_A_JOUR.map((m, i) => (
            <li key={m.version} className={i > 0 ? "border-t pt-5" : ""} style={i > 0 ? { borderColor: "var(--carte-bord)" } : undefined}>
              <CarteMiseAJour maj={m} actuelle={m.version === VERSION_ACTUELLE} />
            </li>
          ))}
        </ol>
      </Section>

      <p className="pb-2 text-center text-[12px] text-[var(--encre-douce)] tabular-nums">Nuages · version {VERSION_ACTUELLE}</p>
    </div>
  );
}
