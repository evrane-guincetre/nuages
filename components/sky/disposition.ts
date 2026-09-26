import { aleatoire } from "@/lib/daily";

export type Point = [number, number, number];

// Place le nuage du jour au centre et les autres en couronne.
// Sur un écran en hauteur (téléphone), la couronne est étirée verticalement.
export function disposer(nombre: number, portrait: boolean, graine: number): Point[] {
  const rand = aleatoire(graine);
  const rx = portrait ? 1.7 : 8.8;
  const ry = portrait ? 7 : 4.6;
  const decalage = portrait ? Math.PI / 6 : Math.PI / 2 / Math.max(nombre, 1);
  const points: Point[] = [];
  for (let i = 0; i < nombre; i++) {
    const angle = decalage + (i / nombre) * Math.PI * 2;
    const r = 0.92 + rand() * 0.16;
    points.push([
      Math.cos(angle) * rx * r,
      Math.sin(angle) * ry * r,
      i % 2 === 0 ? -1.5 - rand() * 1.5 : -4 - rand() * 2,
    ]);
  }
  return points;
}

export const DISTANCE_CAMERA = { portrait: 21, paysage: 15.5 };
