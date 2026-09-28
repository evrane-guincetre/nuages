"use client";

import { useState } from "react";
import type { Nuage } from "@/content/schema";
import { useEnLigne } from "@/lib/horsligne";

// Miniature d'abord ; le lecteur YouTube (sans cookies) ne se charge qu'au clic
export default function Video({ video }: { video: NonNullable<Nuage["video"]> }) {
  const [lance, setLance] = useState(false);
  const enLigne = useEnLigne();
  if (!enLigne && !lance)
    return (
      <section aria-label={`Vidéo : ${video.titre}`}>
        <div
          className="grid aspect-video w-full place-items-center rounded-[var(--rayon-carte)] p-6 text-center text-[14px] text-[var(--encre-douce)]"
          style={{ border: "1px dashed var(--carte-bord)", background: "var(--carte)" }}
        >
          Vidéo disponible avec une connexion
        </div>
        <p className="mt-2 text-[12.5px] text-[var(--encre-douce)]">
          Vidéo · {video.titre} · {video.chaine}
        </p>
      </section>
    );
  return (
    <section aria-label={`Vidéo : ${video.titre}`}>
      <div className="relative aspect-video w-full overflow-hidden rounded-[var(--rayon-carte)] bg-black/80" style={{ border: "1px solid var(--carte-bord)" }}>
        {lance ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video.youtube_id}?autoplay=1&rel=0&cc_load_policy=1&hl=fr&cc_lang_pref=fr`}
            title={video.titre}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setLance(true)}
            className="group absolute inset-0 h-full w-full"
            aria-label={`Lire la vidéo : ${video.titre}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${video.youtube_id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover opacity-80 transition group-hover:opacity-95"
            />
            <span className="absolute inset-0 grid place-items-center">
              <span
                className="grid h-16 w-16 place-items-center rounded-full text-2xl transition group-hover:scale-110"
                style={{ background: "var(--bouton-fond)", color: "var(--bouton-texte)", boxShadow: "0 0 30px var(--accent)" }}
              >
                ▶
              </span>
            </span>
            <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white">
              {video.duree}
            </span>
          </button>
        )}
      </div>
      <p className="mt-2 text-[12.5px] text-[var(--encre-douce)]">
        Vidéo · {video.titre} · {video.chaine}
      </p>
    </section>
  );
}
