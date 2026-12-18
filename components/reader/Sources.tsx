import type { Nuage, NuageImage } from "@/content/schema";
import { dateFr } from "@/lib/types";

const lien = "font-medium underline decoration-1 underline-offset-4 hover:decoration-2";

// Toujours à la toute fin : sources du texte, crédits des images, vidéo
export default function Sources({ nuage }: { nuage: Nuage }) {
  const images: NuageImage[] = [nuage.image, ...nuage.approfondissement.flatMap((s) => (s.image ? [s.image] : []))];
  return (
    <section aria-labelledby="titre-sources" className="carte rounded-[var(--rayon-carte)] p-5 text-[14px] sm:p-7" style={{ background: "var(--saviez-fond)" }}>
      <h2 id="titre-sources" className="font-serif text-[1.9rem] font-semibold">
        Sources
      </h2>

      <h3 className="surtitre mt-4">Sources du texte</h3>
      <ul className="mt-2 flex flex-col gap-3.5">
        {nuage.sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} target="_blank" rel="noopener noreferrer" className={lien} style={{ color: "var(--accent-fonce)" }}>
              {s.titre}
            </a>
            <p className="text-[12.5px] text-[var(--encre-douce)]">
              {s.site} · consulté le {dateFr(s.consulte_le)}
            </p>
            <p className="text-[12.5px] text-[var(--encre-douce)]">A servi à : {s.sert_a}</p>
          </li>
        ))}
      </ul>

      <h3 className="surtitre mt-6">Crédits des images</h3>
      <ul className="mt-2 flex flex-col gap-2.5">
        {images.map((img) => (
          <li key={img.src} className="text-[12.5px] text-[var(--encre-douce)]">
            <a href={img.url_source} target="_blank" rel="noopener noreferrer" className={`${lien} text-[var(--encre)]`}>
              {img.legende ?? img.alt}
            </a>
            <span>
              {" "}
              · {img.credit} ·{" "}
              {img.licence_url ? (
                <a href={img.licence_url} target="_blank" rel="noopener noreferrer" className="underline">
                  {img.licence}
                </a>
              ) : (
                img.licence
              )}
              {img.url_source.includes("wikimedia.org") ? " · Wikimedia Commons" : ""}
            </span>
          </li>
        ))}
      </ul>

      <h3 className="surtitre mt-6">Vidéo</h3>
      {nuage.video ? (
        <p className="mt-2 text-[12.5px] text-[var(--encre-douce)]">
          <a href={nuage.video.url} target="_blank" rel="noopener noreferrer" className={`${lien} text-[var(--encre)]`}>
            {nuage.video.titre}
          </a>{" "}
          · {nuage.video.chaine} · YouTube · vérifiée le {dateFr(nuage.video.verifie_le)}
        </p>
      ) : (
        <p className="mt-2 text-[12.5px] text-[var(--encre-douce)]">Pas de vidéo fiable en français pour ce sujet.</p>
      )}
    </section>
  );
}
