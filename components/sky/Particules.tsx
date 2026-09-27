"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { aleatoire } from "@/lib/daily";

// Moteur de nuages : chaque nuage est un amas de « bouffées » (sprites) tournées vers
// la caméra, toutes dessinées en un seul appel (InstancedMesh). Ces sprites ne
// détectent jamais la souris : seule une sphère invisible fixe sert de zone de clic.
// Tout ce qui bouge (dérive, survol, arrivée, départ) est animé ici, image par image,
// sans passer par l'état React.

export type EtatNuage = {
  id: string;
  cible: THREE.Vector3; // position voulue
  pos: THREE.Vector3; // position actuelle (glisse vers la cible)
  centre: THREE.Vector3; // position affichée (avec la dérive), lue par la zone de clic
  phase: number; // décalage de la dérive
  apparition: number; // 0 -> 1 à l'arrivée, 1 -> 0 au départ
  sortie: THREE.Vector3 | null; // direction de fuite quand le nuage quitte le ciel
  survol: number; // 0 -> 1, interpolé
  survolCible: number;
  vibDebut: number; // moment du début du survol (horloge de la scène)
  couleur: THREE.Color; // couleur de base
  bouffees: Bouffee[];
};

type Bouffee = {
  offset: THREE.Vector3;
  volume: number;
  rotation: number;
  vitesseRot: number;
  densite: number;
  croissance: number;
  opacite: number;
};

type Forme = {
  bounds: [number, number, number];
  segments: number;
  volume: number;
  croissance: number;
  decalage?: [number, number, number];
  opacite?: number;
};

const FORME_JOUR: Forme[] = [
  { bounds: [3, 0.9, 1], segments: 26, volume: 4.2, croissance: 1.6, opacite: 0.88 },
  { bounds: [4, 0.6, 0.8], segments: 10, volume: 2.6, croissance: 1, decalage: [0, -1, -1], opacite: 0.5 },
];
const FORME_AUTRE: Forme[] = [{ bounds: [1.7, 0.55, 0.6], segments: 14, volume: 2.5, croissance: 1.1, opacite: 0.86 }];

export function creerBouffees(graine: number, grand: boolean): Bouffee[] {
  const rand = aleatoire(graine);
  const liste: Bouffee[] = [];
  for (const f of grand ? FORME_JOUR : FORME_AUTRE) {
    for (let i = 0; i < f.segments; i++) {
      const p = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1);
      // Plus gros au centre, plus petit sur les bords
      const bord = Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z));
      p.multiply(new THREE.Vector3(...f.bounds));
      if (f.decalage) p.add(new THREE.Vector3(...f.decalage));
      liste.push({
        offset: p,
        volume: Math.max(0.4, 1 - bord) * f.volume,
        rotation: i * (Math.PI / f.segments),
        vitesseRot: Math.max(0.2, 0.5 * rand()),
        densite: Math.max(0.5, rand()),
        croissance: f.croissance,
        opacite: f.opacite ?? 1,
      });
    }
  }
  return liste;
}

const LIMITE = 420;
const BLANC = new THREE.Color("#ffffff");
const FONDU = 5; // les bouffées s'effacent quand la caméra passe au travers

// Variables réutilisées à chaque image (pas d'allocation dans la boucle)
const _q = new THREE.Quaternion();
const _qz = new THREE.Quaternion();
const _axe = new THREE.Vector3(0, 0, 1);
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _c = new THREE.Color();

type Tri = { dist: number; m: THREE.Matrix4; c: THREE.Color; o: number };

// Tampons partagés (une seule scène à la fois)
const OPACITES = new Float32Array(LIMITE).fill(1);
const TRI: Tri[] = Array.from({ length: LIMITE }, () => ({
  dist: 0,
  m: new THREE.Matrix4(),
  c: new THREE.Color(),
  o: 1,
}));

export default function Particules({
  etatsRef,
  reduit,
  opacite,
}: {
  etatsRef: React.MutableRefObject<Map<string, EtatNuage>>;
  reduit: boolean;
  opacite: number; // opacité des nuages selon le moment du jour (theme.ts → CIELS)
}) {
  const texture = useTexture("/textures/cloud.png");
  const mesh = useRef<THREE.InstancedMesh>(null);

  const materiau = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false });
    m.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "attribute float opaciteNuage;\nvarying float vOpacite;\n" +
        shader.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\nvOpacite = opaciteNuage;");
      shader.fragmentShader =
        "varying float vOpacite;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          "#include <opaque_fragment>\ngl_FragColor = vec4(outgoingLight, diffuseColor.a * vOpacite);"
        );
    };
    return m;
  }, [texture]);

  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    m.setColorAt(0, BLANC);
    m.instanceColor!.setUsage(THREE.DynamicDrawUsage);
  }, []);

  useFrame((state, delta) => {
    const m = mesh.current;
    if (!m) return;
    const t = state.clock.elapsedTime;
    const cam = state.camera.position;
    _q.copy(state.camera.quaternion);
    const dt = Math.min(delta, 0.1);
    const derive = reduit ? 0 : 1;
    let n = 0;
    let anime = false;

    for (const e of etatsRef.current.values()) {
      // Arrivée / départ
      if (e.sortie) {
        e.apparition = Math.max(0, e.apparition - dt * (reduit ? 6 : 1.1));
        e.pos.addScaledVector(e.sortie, dt * 9);
        if (e.apparition <= 0) {
          etatsRef.current.delete(e.id);
          continue;
        }
      } else {
        e.apparition = Math.min(1, e.apparition + dt * (reduit ? 6 : 0.9));
        e.pos.x = THREE.MathUtils.damp(e.pos.x, e.cible.x, reduit ? 20 : 2.2, dt);
        e.pos.y = THREE.MathUtils.damp(e.pos.y, e.cible.y, reduit ? 20 : 2.2, dt);
        e.pos.z = THREE.MathUtils.damp(e.pos.z, e.cible.z, reduit ? 20 : 2.2, dt);
      }
      e.survol = THREE.MathUtils.damp(e.survol, e.survolCible, 9, dt);
      if (e.apparition < 1 || Math.abs(e.survol - e.survolCible) > 0.002) anime = true;

      e.centre.set(
        e.pos.x + Math.sin(t * 0.06 + e.phase * 1.7) * 0.45 * derive,
        e.pos.y + Math.sin(t * 0.22 + e.phase) * 0.22 * derive,
        e.pos.z
      );

      // Petite vibration au début du survol (même horloge que la scène)
      let vib = 0;
      const ecoule = t - e.vibDebut;
      if (!reduit && e.survolCible > 0 && ecoule >= 0 && ecoule < 1) {
        vib = Math.sin(ecoule * 38) * 0.04 * Math.exp(-ecoule * 5);
      }

      const a = 1 - Math.pow(1 - e.apparition, 3);
      const echelle = (0.6 + 0.4 * a) * (1 + 0.09 * e.survol);
      _c.copy(e.couleur).lerp(BLANC, 0.42 * e.survol);

      for (const b of e.bouffees) {
        if (n >= LIMITE) break;
        b.rotation += dt * b.vitesseRot * (reduit ? 0 : 0.12);
        _p.copy(b.offset).multiplyScalar(echelle).add(e.centre);
        _p.x += vib;
        const taille =
          echelle * (b.volume + ((1 + Math.sin(t * b.densite * 0.12 * derive)) / 2) * b.croissance);
        _qz.setFromAxisAngle(_axe, b.rotation);
        const slot = TRI[n];
        slot.m.compose(_p, _qz.premultiply(_q), _s.set(taille, taille, taille));
        slot.dist = _p.distanceTo(cam);
        slot.c.copy(_c);
        slot.o = b.opacite * opacite * a * (slot.dist < FONDU ? slot.dist / FONDU : 1);
        n++;
      }
    }

    // Du plus loin au plus proche, sinon la transparence se mélange mal
    const actifs = TRI.slice(0, n).sort((x, y) => y.dist - x.dist);
    for (let i = 0; i < n; i++) {
      m.setMatrixAt(i, actifs[i].m);
      m.setColorAt(i, actifs[i].c);
      OPACITES[i] = actifs[i].o;
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.geometry.attributes.opaciteNuage.needsUpdate = true;
    if (anime) state.invalidate();
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, LIMITE]} frustumCulled={false} raycast={() => null}>
      <planeGeometry args={[1, 1]}>
        <instancedBufferAttribute attach="attributes-opaciteNuage" args={[OPACITES, 1]} />
      </planeGeometry>
      <primitive object={materiau} attach="material" />
    </instancedMesh>
  );
}
