"use client";

import { useState } from "react";
import type { Nuage } from "@/content/schema";

// Miniature d'abord ; le lecteur YouTube (sans cookies) ne se charge qu'au clic
export default function Video({ video }: { video: NonNullable<Nuage["video"]> }) {
  const [lance, setLance] = useState(false);
  return (
    <section aria-labelledby="titre-video" className="verre overflow-hidden rounded-[2rem]">
      <div className="relative aspect-video w-full bg-black/80">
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
              className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
            />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-2xl text-slate-900 shadow-xl transition group-hover:scale-110">
                ▶
              </span>
            </span>
          </button>
        )}
      </div>
      <div className="p-6 sm:px-10">
        <h2 id="titre-video" className="text-xs font-medium tracking-[0.18em] text-[var(--encre-douce)] uppercase">
          Vidéo · {video.duree}
        </h2>
        <p className="mt-1 font-serif text-xl">{video.titre}</p>
        <p className="text-sm text-[var(--encre-douce)]">{video.chaine}</p>
      </div>
    </section>
  );
}
