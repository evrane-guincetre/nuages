"use client";

import { useEffect, useRef, useState } from "react";
import type { NuageImage } from "@/content/schema";
import { IconeAgrandir, IconeFermer, IconeZoomMoins, IconeZoomPlus } from "@/components/ui/Icones";
import ImageNuage from "./ImageNuage";

// Image de la page de lecture : un toucher (ou un clic) l'ouvre en grand.
// La fenêtre est un <dialog> : Échap, le bouton retour d'Android et le retour du focus sont gérés par le navigateur.
export default function ImageAgrandissable({
  image,
  sizes,
  prioritaire,
  className,
  classeRepere,
}: {
  image: NuageImage;
  sizes?: string;
  prioritaire?: boolean;
  className?: string;
  classeRepere: string; // place et couleurs de la petite icône
}) {
  const [ouverte, setOuverte] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOuverte(true)}
        aria-haspopup="dialog"
        aria-label={`Agrandir l'image : ${image.alt}`}
        className="relative block w-full cursor-zoom-in"
      >
        <ImageNuage image={image} sizes={sizes} prioritaire={prioritaire} className={className} />
        <span className={`absolute grid h-7 w-7 place-items-center rounded-full ${classeRepere}`} aria-hidden>
          <IconeAgrandir className="h-3.5 w-3.5" />
        </span>
      </button>
      {ouverte && <Visionneuse image={image} onFermee={() => setOuverte(false)} />}
    </>
  );
}

type Vue = { zoom: number; x: number; y: number; doux: boolean };
type Point = { x: number; y: number };

const ENTIERE: Vue = { zoom: 1, x: 0, y: 0, doux: true };
const ZOOM_TOUCHER = 2.5;
const ZOOM_MAX = 5;

const milieu = (p: Point[]): Point => ({
  x: p.reduce((s, q) => s + q.x, 0) / p.length,
  y: p.reduce((s, q) => s + q.y, 0) / p.length,
});
const ecart = (p: Point[]) => (p.length < 2 ? 0 : Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y));

function Visionneuse({ image, onFermee }: { image: NuageImage; onFermee: () => void }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const boutonFermer = useRef<HTMLButtonElement>(null);
  const courante = useRef<Vue>(ENTIERE);
  const doigts = useRef(new Map<number, Point>());
  const depart = useRef<Point | null>(null);
  const glisse = useRef(false);
  const [vue, setVue] = useState<Vue>(ENTIERE);

  // Garde le point `avant` (repère : centre du cadre) sous `apres`, sans laisser l'image sortir de l'écran
  const deplacer = (avant: Point, apres: Point, facteur: number, doux: boolean) => {
    const boite = cadre.current;
    const img = boite?.querySelector("img");
    if (!boite || !img) return;
    const v = courante.current;
    const zoom = Math.min(ZOOM_MAX, Math.max(1, v.zoom * facteur));
    const f = zoom / v.zoom;
    const borne = (n: number, taille: number, place: number) => {
      const max = Math.max(0, (taille * zoom - place) / 2);
      return Math.min(max, Math.max(-max, n));
    };
    courante.current = {
      zoom,
      x: borne(apres.x - (avant.x - v.x) * f, img.offsetWidth, boite.clientWidth),
      y: borne(apres.y - (avant.y - v.y) * f, img.offsetHeight, boite.clientHeight),
      doux,
    };
    setVue(courante.current);
  };

  const depuisCentre = (e: { clientX: number; clientY: number }): Point => {
    const r = cadre.current!.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 };
  };

  const zoomer = (facteur: number, point: Point = { x: 0, y: 0 }) => deplacer(point, point, facteur, true);

  useEffect(() => {
    const d = fenetre.current!;
    if (!d.open) d.showModal();
    boutonFermer.current?.focus();
    // Téléphone tourné ou fenêtre redimensionnée : on repart de l'image entière
    const entiere = () => {
      courante.current = ENTIERE;
      setVue(ENTIERE);
    };
    window.addEventListener("resize", entiere);
    return () => window.removeEventListener("resize", entiere);
  }, []);

  // Molette : écouteur direct, car ceux de React ne peuvent pas bloquer le défilement de la page
  const molette = useRef<(e: WheelEvent) => void>(() => {});
  useEffect(() => {
    molette.current = (e) => {
      e.preventDefault();
      const p = depuisCentre(e);
      deplacer(p, p, Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.002)), false);
    };
  });
  useEffect(() => {
    const d = fenetre.current!;
    const f = (e: WheelEvent) => molette.current(e);
    d.addEventListener("wheel", f, { passive: false });
    return () => d.removeEventListener("wheel", f);
  }, []);

  const lacher = (e: React.PointerEvent) => {
    doigts.current.delete(e.pointerId);
  };

  const clavier = (e: React.KeyboardEvent) => {
    const pas = 80;
    const fleches: Record<string, Point> = {
      ArrowLeft: { x: pas, y: 0 },
      ArrowRight: { x: -pas, y: 0 },
      ArrowUp: { x: 0, y: pas },
      ArrowDown: { x: 0, y: -pas },
    };
    if (e.key === "+" || e.key === "=") zoomer(1.5);
    else if (e.key === "-") zoomer(1 / 1.5);
    else if (fleches[e.key]) deplacer({ x: 0, y: 0 }, fleches[e.key], 1, true);
    else return;
    e.preventDefault();
  };

  const agrandie = vue.zoom > 1.01;

  return (
    <dialog ref={fenetre} onClose={onFermee} onKeyDown={clavier} aria-label="Image agrandie" className="visionneuse">
      <div
        ref={cadre}
        className="absolute inset-0 flex touch-none items-center justify-center overflow-hidden select-none"
        onPointerDown={(e) => {
          if (doigts.current.size === 0) {
            glisse.current = false;
            depart.current = { x: e.clientX, y: e.clientY };
          } else glisse.current = true; // deuxième doigt : pincement, pas un toucher
          doigts.current.set(e.pointerId, depuisCentre(e));
        }}
        onPointerMove={(e) => {
          if (!doigts.current.has(e.pointerId)) return;
          if (!glisse.current) {
            const d = depart.current!;
            if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
            glisse.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
          }
          const avant = [...doigts.current.values()];
          doigts.current.set(e.pointerId, depuisCentre(e));
          const apres = [...doigts.current.values()];
          deplacer(milieu(avant), milieu(apres), ecart(avant) ? ecart(apres) / ecart(avant) : 1, false);
        }}
        onPointerUp={lacher}
        onPointerCancel={lacher}
        onPointerLeave={lacher}
        onClick={(e) => {
          if (glisse.current) return;
          if (!(e.target instanceof HTMLImageElement)) fenetre.current?.close();
          else if (agrandie) {
            courante.current = ENTIERE;
            setVue(ENTIERE);
          } else zoomer(ZOOM_TOUCHER, depuisCentre(e));
        }}
      >
        <div
          style={{
            width: `min(100vw, 1600px, calc((100dvh - 11rem) * ${image.largeur / image.hauteur}))`,
            transform: `translate(${vue.x}px, ${vue.y}px) scale(${vue.zoom})`,
            transition: vue.doux ? "transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)" : "none",
            cursor: agrandie ? "grab" : "zoom-in",
            // Version déjà chargée, visible en attendant la grande
            background: `url("${image.src}-960.webp") center / 100% 100%`,
          }}
          onDragStart={(e) => e.preventDefault()}
        >
          <ImageNuage image={image} sizes="1600px" prioritaire className="block h-auto w-full" />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] [&_button]:pointer-events-auto">
        <div className="flex gap-2">
          <button type="button" className="bouton-rond bouton-flottant disabled:opacity-45" aria-label="Réduire" disabled={!agrandie} onClick={() => zoomer(1 / 1.6)}>
            <IconeZoomMoins />
          </button>
          <button type="button" className="bouton-rond bouton-flottant disabled:opacity-45" aria-label="Zoomer" disabled={vue.zoom >= ZOOM_MAX} onClick={() => zoomer(1.6)}>
            <IconeZoomPlus />
          </button>
        </div>
        <button ref={boutonFermer} type="button" className="bouton-rond bouton-flottant" aria-label="Fermer" onClick={() => fenetre.current?.close()}>
          <IconeFermer />
        </button>
      </div>

      {/* Légende masquée pendant le zoom pour ne rien cacher de l'image */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-white/85 transition-opacity"
        style={{ opacity: agrandie ? 0 : 1 }}
      >
        <p className="mx-auto line-clamp-3 max-w-[44rem] text-[13px] leading-snug">{image.legende ?? image.alt}</p>
        <p className="mt-1 text-[11.5px] text-white/65">
          {image.credit}, {image.licence}
        </p>
      </div>
    </dialog>
  );
}
