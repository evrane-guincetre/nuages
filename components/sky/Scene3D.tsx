"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { NuageResume } from "@/content/schema";
import { TEINTES } from "@/theme/theme";
import type { EtatCiel } from "@/lib/ciel";
import Etiquette, { type StatutNuage } from "./Etiquette";
import Particules, { creerBouffees, type EtatNuage } from "./Particules";
import { DISTANCE_CAMERA, disposer, type Point } from "./disposition";

export type Glisse = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  actif: boolean;
  bouge: boolean; // vrai dès que le doigt ou la souris a dépassé le seuil : ce n'est plus un clic
};

export type ElementCiel = { n: NuageResume; grand: boolean; statut: StatutNuage };

type Props = {
  elements: ElementCiel[]; // le nuage du jour en premier
  graine: number;
  ciel: EtatCiel;
  reduit: boolean;
  envol: string | null;
  glisseRef: MutableRefObject<Glisse>;
  onChoisir: (id: string) => void;
  onSurvol: (id: string) => void;
  onMenu: (id: string, x: number, y: number) => void;
  onAppui: (id: string, x: number, y: number) => void;
  onLent: () => void;
};

export default function Scene3D(props: Props) {
  // Calque qui reçoit les étiquettes HTML. Il nous appartient : quand la scène se
  // ferme, drei peut y retirer ses éléments sans erreur (« removeChild »).
  const calqueRef = useRef<HTMLDivElement>(null!);
  return (
    <>
    <Canvas
      flat
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 50, position: [0, 0, DISTANCE_CAMERA.paysage], near: 0.1, far: 100 }}
      frameloop={props.reduit ? "demand" : "always"}
      style={{ position: "absolute", inset: 0 }}
    >
      <Contenu {...props} calqueRef={calqueRef} />
    </Canvas>
    <div ref={calqueRef} className="pointer-events-none absolute inset-0 overflow-hidden" />
    </>
  );
}

// Graine stable tirée de l'identifiant : un nuage garde toujours la même forme
function graineDe(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return h >>> 0;
}

// Couleur d'un nuage 3D : couleur du ciel (theme.ts → CIELS) + léger reflet du type
function couleurDe(ciel: EtatCiel, el: ElementCiel): THREE.Color {
  const teintes = TEINTES[ciel.nuit ? "nuit" : "jour"];
  const c = new THREE.Color(ciel.nuage);
  c.lerp(new THREE.Color(teintes[el.n.type]), el.grand ? 0.04 : 0.1);
  if (el.statut.revoir) c.lerp(new THREE.Color(ciel.halo), 0.2);
  return c;
}

function Contenu({
  elements,
  graine,
  ciel,
  reduit,
  envol,
  glisseRef,
  onChoisir,
  onSurvol,
  onMenu,
  onAppui,
  onLent,
  calqueRef,
}: Props & { calqueRef: MutableRefObject<HTMLDivElement> }) {
  const { size, invalidate } = useThree();
  const portrait = size.width < size.height;
  const etatsRef = useRef(new Map<string, EtatNuage>());

  // Positions calculées une seule fois par ciel (graine) et par orientation
  const { points, limites } = useMemo(
    () => disposer(elements.length - 1, portrait, graine),
    [elements.length, portrait, graine]
  );
  const cibles = useMemo(() => {
    const m = new Map<string, Point>();
    elements.forEach((el, i) => m.set(el.n.id, i === 0 ? [0, portrait ? (elements.length <= 5 ? 0.7 : 1.8) : 0.4, 0] : points[i - 1]));
    return m;
  }, [elements, points, portrait]);

  // Synchronise les nuages animés avec la liste : les nouveaux arrivent du fond,
  // ceux qui ne sont plus dans le ciel s'éloignent puis disparaissent.
  useLayoutEffect(() => {
    const etats = etatsRef.current;
    elements.forEach((el, i) => {
      const cible = new THREE.Vector3(...cibles.get(el.n.id)!);
      const existant = etats.get(el.n.id);
      if (existant) {
        existant.cible.copy(cible);
        existant.couleur.copy(couleurDe(ciel, el));
        existant.sortie = null;
      } else {
        const depart = cible.clone().multiplyScalar(1.4);
        depart.z -= 14;
        etats.set(el.n.id, {
          id: el.n.id,
          cible,
          pos: depart,
          centre: depart.clone(),
          phase: i + 1,
          apparition: 0,
          sortie: null,
          survol: 0,
          survolCible: 0,
          vibDebut: -10,
          couleur: couleurDe(ciel, el),
          bouffees: creerBouffees(graineDe(el.n.id), el.grand),
        });
      }
    });
    const presents = new Set(elements.map((el) => el.n.id));
    for (const e of etats.values()) {
      if (!presents.has(e.id) && !e.sortie) {
        const dir = new THREE.Vector3(e.pos.x || 0.5, e.pos.y || 0.3, 0).normalize();
        dir.z = -0.8;
        e.sortie = dir;
      }
    }
    invalidate();
  }, [elements, cibles, ciel, invalidate]);

  const cible = envol ? cibles.get(envol) ?? null : null;

  return (
    <>
      <Camera portrait={portrait} glisseRef={glisseRef} cible={cible} reduit={reduit} limites={limites} />
      <SondeFps onLent={onLent} />
      <Suspense fallback={null}>
        <Particules etatsRef={etatsRef} reduit={reduit} opacite={ciel.opacite} />
        <Halo etatsRef={etatsRef} id={elements[0]?.n.id} couleur={ciel.halo} nuit={ciel.nuit} />
      </Suspense>
      {/* Le tout premier <Html> monté dans la scène reste vide (effet de bord de drei
          au premier rendu du Canvas) : celui-ci, invisible, absorbe ce défaut. */}
      <Html portal={calqueRef}>
        <span hidden />
      </Html>
      {elements.map((el) => (
        <ZoneNuage
          key={el.n.id}
          element={el}
          etatsRef={etatsRef}
          glisseRef={glisseRef}
          onChoisir={onChoisir}
          onSurvol={onSurvol}
          onMenu={onMenu}
          onAppui={onAppui}
          calqueRef={calqueRef}
        />
      ))}
    </>
  );
}

// Zone de clic et étiquette d'un nuage. La sphère invisible suit la dérive lente du
// nuage mais jamais son grossissement ni sa vibration : sa taille ne change pas au
// survol, la souris ne peut donc pas entrer et sortir en boucle.
function ZoneNuage({
  element,
  etatsRef,
  glisseRef,
  onChoisir,
  onSurvol,
  onMenu,
  onAppui,
  calqueRef,
}: {
  element: ElementCiel;
  calqueRef: MutableRefObject<HTMLDivElement>;
  etatsRef: MutableRefObject<Map<string, EtatNuage>>;
  glisseRef: MutableRefObject<Glisse>;
  onChoisir: (id: string) => void;
  onSurvol: (id: string) => void;
  onMenu: (id: string, x: number, y: number) => void;
  onAppui: (id: string, x: number, y: number) => void;
}) {
  const { n, grand, statut } = element;
  const id = n.id;
  const groupe = useRef<THREE.Group>(null);
  const surSphereRef = useRef(false);
  const surEtiquetteRef = useRef(false);
  const minuteurRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [actif, setActif] = useState(false);
  const { clock, invalidate } = useThree();

  useFrame(() => {
    const e = etatsRef.current.get(id);
    if (e && groupe.current) groupe.current.position.copy(e.centre);
  });

  useEffect(() => () => clearTimeout(minuteurRef.current), []);

  // Survol = sphère OU étiquette. On attend un peu avant de dire « sorti ».
  const majSurvol = () => {
    const dedans = surSphereRef.current || surEtiquetteRef.current;
    const e = etatsRef.current.get(id);
    clearTimeout(minuteurRef.current);
    if (dedans) {
      if (e && e.survolCible !== 1) {
        e.survolCible = 1;
        e.vibDebut = clock.elapsedTime;
        onSurvol(id);
      }
      setActif(true);
      document.body.style.cursor = "pointer";
      invalidate();
    } else {
      minuteurRef.current = setTimeout(() => {
        if (surSphereRef.current || surEtiquetteRef.current) return;
        const x = etatsRef.current.get(id);
        if (x) x.survolCible = 0;
        setActif(false);
        document.body.style.cursor = "";
        invalidate();
      }, 140);
    }
  };

  const choisir = () => {
    if (glisseRef.current.bouge) return;
    const e = etatsRef.current.get(id);
    if (e) {
      e.survolCible = 1;
      e.vibDebut = clock.elapsedTime;
    }
    invalidate();
    onChoisir(id);
  };

  const rayon: [number, number, number] = grand ? [4.4, 2.4, 1.6] : [2.5, 1.5, 1];

  return (
    <group ref={groupe}>
      <mesh
        scale={rayon}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType !== "mouse") return;
          surSphereRef.current = true;
          majSurvol();
        }}
        onPointerOut={(e) => {
          if (e.pointerType !== "mouse") return;
          surSphereRef.current = false;
          majSurvol();
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (e.pointerType !== "mouse") onAppui(id, e.nativeEvent.clientX, e.nativeEvent.clientY);
        }}
        onClick={(e) => {
          e.stopPropagation();
          choisir();
        }}
        onContextMenu={(e) => {
          e.stopPropagation();
          e.nativeEvent.preventDefault();
          onMenu(id, e.nativeEvent.clientX, e.nativeEvent.clientY);
        }}
      >
        <sphereGeometry args={[1, 16, 12]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
      <Html portal={calqueRef} center position={[0, 0, 1.2]} zIndexRange={[grand ? 30 : 20, 0]}>
        <Etiquette
          nuage={n}
          grand={grand}
          statut={statut}
          actif={actif}
          onChoisir={choisir}
          onSurvol={(v) => {
            surEtiquetteRef.current = v;
            majSurvol();
          }}
          onMenu={(x, y) => onMenu(id, x, y)}
          onAppui={(e) => {
            if (e.pointerType !== "mouse") onAppui(id, e.clientX, e.clientY);
          }}
        />
      </Html>
    </group>
  );
}

// Caméra : glisser pour explorer (avec inertie), puis vol vers le nuage choisi
function Camera({
  portrait,
  glisseRef,
  cible,
  reduit,
  limites,
}: {
  portrait: boolean;
  glisseRef: MutableRefObject<Glisse>;
  cible: Point | null;
  reduit: boolean;
  limites: { x: number; y: number };
}) {
  const regardRef = useRef(new THREE.Vector3());
  const distance = portrait ? DISTANCE_CAMERA.portrait : DISTANCE_CAMERA.paysage;

  useFrame((state, delta) => {
    const camera = state.camera;
    const g = glisseRef.current;
    const dt = Math.min(delta, 0.1);
    if (!g.actif) {
      g.x += g.vx;
      g.y += g.vy;
      g.vx *= 0.92;
      g.vy *= 0.92;
      if (Math.abs(g.vx) < 1e-4) g.vx = 0;
      if (Math.abs(g.vy) < 1e-4) g.vy = 0;
    }
    g.x = THREE.MathUtils.clamp(g.x, -limites.x, limites.x);
    g.y = THREE.MathUtils.clamp(g.y, -limites.y, limites.y);

    let px = g.x;
    let py = g.y;
    let pz = distance;
    let rx = g.x * 0.7;
    let ry = g.y * 0.7;
    let rz = 0;
    let vitesse = 5;
    if (cible && !reduit) {
      px = cible[0];
      py = cible[1];
      pz = cible[2] + 0.6;
      rx = cible[0];
      ry = cible[1];
      rz = cible[2];
      vitesse = 3.2;
    }
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px, vitesse, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, py, vitesse, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pz, vitesse, dt);
    const r = regardRef.current;
    r.set(
      THREE.MathUtils.damp(r.x, rx, vitesse, dt),
      THREE.MathUtils.damp(r.y, ry, vitesse, dt),
      THREE.MathUtils.damp(r.z, rz, vitesse, dt)
    );
    camera.lookAt(r);
    if (g.vx || g.vy || g.actif || Math.abs(camera.position.z - pz) > 0.01 || Math.abs(camera.position.x - px) > 0.01)
      state.invalidate();
  });
  return null;
}

// Mesure les images par seconde pendant les 8 premières secondes, par tranches de
// 2 secondes : si une tranche descend sous 28 images/s, on passe à la version 2D.
function SondeFps({ onLent }: { onLent: () => void }) {
  const mesureRef = useRef({ debut: 0, images: 0, tranches: 0, fini: false });
  useFrame((state) => {
    const m = mesureRef.current;
    if (m.fini) return;
    const t = state.clock.elapsedTime;
    if (t < 1) return;
    if (!m.debut) m.debut = t;
    m.images++;
    if (t - m.debut >= 2) {
      const fps = m.images / (t - m.debut);
      m.tranches++;
      m.debut = t;
      m.images = 0;
      if (fps < 28) {
        m.fini = true;
        onLent();
      } else if (m.tranches >= 4) m.fini = true;
    }
  });
  return null;
}

// Halo lumineux derrière le nuage du jour (pêche le jour, or la nuit)
let textureHalo: THREE.CanvasTexture | null = null;
function lireTextureHalo() {
  if (textureHalo) return textureHalo;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, "rgba(255,255,255,1)");
  d.addColorStop(0.35, "rgba(255,255,255,0.45)");
  d.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  textureHalo = new THREE.CanvasTexture(c);
  return textureHalo;
}

function Halo({
  etatsRef,
  id,
  couleur,
  nuit,
}: {
  etatsRef: MutableRefObject<Map<string, EtatNuage>>;
  id?: string;
  couleur: string;
  nuit: boolean;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => lireTextureHalo(), []);
  useFrame(() => {
    const e = id ? etatsRef.current.get(id) : undefined;
    const m = mesh.current;
    if (!m || !e) return;
    m.position.set(e.centre.x, e.centre.y, e.centre.z - 1.2);
    const mat = m.material as THREE.MeshBasicMaterial;
    mat.opacity = (nuit ? 0.42 : 0.6) * e.apparition * (1 + 0.25 * e.survol);
  });
  return (
    <mesh ref={mesh} scale={[13, 8.5, 1]} raycast={() => null} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} color={couleur} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0} />
    </mesh>
  );
}
