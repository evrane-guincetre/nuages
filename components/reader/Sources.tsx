import type { Nuage, NuageImage } from "@/content/schema";
import { dateFr } from "@/lib/types";

// Toujours en dernier : sources du texte, crédits des images, vidéo
export default function Sources({ nuage }: { nuage: Nuage }) {
  const images: NuageImage[] = [
    nuage.image,
    ...nuage.approfondissement.flatMap((s) => (s.image ? [s.image] : [])),
  ];
  return (
    <section aria-labelledby="titre-sources" className="verre rounded-[2rem] p-6 text-[15px] sm:p-10">
      <h2 id="titre-sources" className="font-serif text-2xl">
        Sources
      </h2>
      <p className="mt-1 text-sm text-[var(--encre-douce)]">Vérifié le {dateFr(nuage.verifie_le)}</p>

      <h3 className="mt-6 text-xs font-medium tracking-[0.18em] text-[var(--encre-douce)] uppercase">
        Sources du texte
      </h3>
      <ul className="mt-3 flex flex-col gap-4">
        {nuage.sources.map((s) => (
          <li key={s.url}>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              {s.titre}
            </a>
            <span className="text-[var(--encre-douce)]">
              {" "}
              — {s.site}, consulté le {dateFr(s.consulte_le)}
            </span>
            <p className="mt-0.5 text-sm text-[var(--encre-douce)]">A servi à vérifier : {s.sert_a}</p>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 text-xs font-medium tracking-[0.18em] text-[var(--encre-douce)] uppercase">
        Crédits des images
      </h3>
      <ul className="mt-3 flex flex-col gap-3">
        {images.map((img) => (
          <li key={img.src}>
            <a
              href={img.url_source}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              {img.legende ?? img.alt}
            </a>
            <span className="text-[var(--encre-douce)]">
              {" "}
              — {img.credit} ·{" "}
              {img.licence_url ? (
                <a href={img.licence_url} target="_blank" rel="noopener noreferrer" className="underline">
                  {img.licence}
                </a>
              ) : (
                img.licence
              )}{" "}
              · Wikimedia Commons
            </span>
          </li>
        ))}
      </ul>

      <h3 className="mt-8 text-xs font-medium tracking-[0.18em] text-[var(--encre-douce)] uppercase">
        Vidéo
      </h3>
      {nuage.video ? (
        <p className="mt-3">
          <a
            href={nuage.video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            {nuage.video.titre}
          </a>
          <span className="text-[var(--encre-douce)]">
            {" "}
            — {nuage.video.chaine}, YouTube, vérifiée le {dateFr(nuage.video.verifie_le)}
          </span>
        </p>
      ) : (
        <p className="mt-3 text-[var(--encre-douce)]">Pas de vidéo pour ce nuage.</p>
      )}
    </section>
  );
}
