import { aleatoire } from "@/lib/daily";

export type Point = [number, number, number];

export const DISTANCE_CAMERA = { portrait: 21, paysage: 15.5 };

// Place les suggestions autour du nuage du jour (au centre). Les positions ne
// dépendent que du nombre de nuages, de l'orientation de l'écran et de la graine
// du ciel : elles restent identiques d'un rendu à l'autre.
export function disposer(
  nombre: number,
  portrait: boolean,
  graine: number
): { points: Point[]; limites: { x: number; y: number } } {
  const rand = aleatoire(graine);
  const profondeur = (i: number) => (i % 2 === 0 ? -1.5 - rand() * 1.5 : -4 - rand() * 2);
  const points: Point[] = [];

  if (portrait) {
    // Téléphone : colonne en zigzag au-dessus et au-dessous du nuage du jour
    for (let i = 0; i < nombre; i++) {
      const rang = Math.floor(i / 2) + 1;
      const sens = i % 2 === 0 ? 1 : -1;
      const cote = Math.floor(i / 2) % 2 === 0 ? 1 : -1;
      points.push([cote * sens * (1.2 + rand() * 0.5), sens * (rang * 3.3 - 0.2 + rand() * 0.4), profondeur(i)]);
    }
  } else {
    // Écran large : une couronne, ou deux au-delà de 6 suggestions
    const anneaux =
      nombre <= 6
        ? [{ n: nombre, rx: 8.8, ry: 4.6 }]
        : [
            { n: Math.ceil(nombre / 2), rx: 6.4, ry: 3.4 },
            { n: Math.floor(nombre / 2), rx: 11.2, ry: 5.8 },
          ];
    let i = 0;
    anneaux.forEach((a, k) => {
      const decalage = Math.PI / 2 / Math.max(a.n, 1) + (k * Math.PI) / Math.max(a.n, 1);
      for (let j = 0; j < a.n; j++, i++) {
        const angle = decalage + (j / a.n) * Math.PI * 2;
        const r = 0.92 + rand() * 0.16;
        points.push([Math.cos(angle) * a.rx * r, Math.sin(angle) * a.ry * r, profondeur(i)]);
      }
    });
  }

  const maxX = Math.max(0, ...points.map((p) => Math.abs(p[0])));
  const maxY = Math.max(0, ...points.map((p) => Math.abs(p[1])));
  return {
    points,
    limites: portrait
      ? { x: 3, y: Math.max(3, maxY - 4) }
      : { x: Math.max(7, maxX - 5), y: Math.max(5, maxY - 1) },
  };
}
