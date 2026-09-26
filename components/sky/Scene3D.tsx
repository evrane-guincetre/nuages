"use client";

import { useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Cloud, Clouds, Html } from "@react-three/drei";
import * as THREE from "three";
import type { NuageResume } from "@/content/schema";
import { TYPE_INFO } from "@/lib/types";
import Etiquette from "./Etiquette";
import { DISTANCE_CAMERA, disposer, type Point } from "./disposition";

export type Glisse = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  actif: boolean;
  bouge: boolean;
};

type Props = {
  jour: NuageResume;
  autres: NuageResume[];
  lus: Set<string>;
  graine: number;
  couleurCiel: string;
  reduit: boolean;
  envol: string | null;
  glisseRef: MutableRefObject<Glisse>;
  onChoisir: (id: string) => void;
  onSurvol: (id: string) => void;
  onLent: () => void;
};

const LIMITE_X = 7;
const LIMITE_Y = 6;

export default function Scene3D(props: Props) {
  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 50, position: [0, 0, DISTANCE_CAMERA.paysage], near: 0.1, far: 100 }}
      frameloop={props.reduit ? "demand" : "always"}
      style={{ position: "absolute", inset: 0 }}
    >
      <Contenu {...props} />
    </Canvas>
  );
}

function Contenu({
  jour,
  autres,
  lus,
  graine,
  couleurCiel,
  reduit,
  envol,
  glisseRef,
  onChoisir,
  onSurvol,
  onLent,
}: Props) {
  const { size } = useThree();
  const portrait = size.width < size.height;
  const positions = useMemo(
    () => disposer(autres.length, portrait, graine),
    [autres.length, portrait, graine]
  );
  const tous = useMemo(
    () => [
      { n: jour, pos: [0, portrait ? 0 : 0.4, 0] as Point, grand: true },
      ...autres.map((n, i) => ({ n, pos: positions[i], grand: false })),
    ],
    [jour, autres, positions, portrait]
  );
  const cible = envol ? tous.find((t) => t.n.id === envol)?.pos ?? null : null;

  return (
    <>
      <Camera portrait={portrait} glisseRef={glisseRef} cible={cible} reduit={reduit} />
      <SondeFps onLent={onLent} />
      <Clouds material={THREE.MeshBasicMaterial} texture="/textures/cloud.png" limit={260}>
        {tous.map((t, i) => (
          <Nuage3D
            key={`${t.n.id}-${graine}`}
            nuage={t.n}
            position={t.pos}
            grand={t.grand}
            index={i}
            lu={lus.has(t.n.id)}
            couleurCiel={couleurCiel}
            reduit={reduit}
            glisseRef={glisseRef}
            onChoisir={onChoisir}
            onSurvol={onSurvol}
          />
        ))}
      </Clouds>
    </>
  );
}

function Nuage3D({
  nuage,
  position,
  grand,
  index,
  lu,
  couleurCiel,
  reduit,
  glisseRef,
  onChoisir,
  onSurvol,
}: {
  nuage: NuageResume;
  position: Point;
  grand: boolean;
  index: number;
  lu: boolean;
  couleurCiel: string;
  reduit: boolean;
  glisseRef: MutableRefObject<Glisse>;
  onChoisir: (id: string) => void;
  onSurvol: (id: string) => void;
}) {
  const groupe = useRef<THREE.Group>(null);
  const [survol, setSurvol] = useState(false);
  const debutSurvol = useRef(0);
  const apparition = useRef(0);
  const { invalidate } = useThree();

  // Couleur : blanc du ciel + reflet de la teinte du type (+ doré si déjà lu)
  const couleur = useMemo(() => {
    const c = new THREE.Color(couleurCiel);
    c.lerp(new THREE.Color(TYPE_INFO[nuage.type].teinte), grand ? 0.1 : 0.16);
    if (lu) c.lerp(new THREE.Color("#ffe19a"), 0.3);
    if (survol) c.lerp(new THREE.Color("#ffffff"), 0.45);
    return `#${c.getHexString()}`;
  }, [couleurCiel, nuage.type, grand, lu, survol]);

  useFrame((state, delta) => {
    const g = groupe.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    apparition.current = Math.min(1, apparition.current + delta * (reduit ? 10 : 1.4));
    const a = 1 - Math.pow(1 - apparition.current, 3);
    const derive = reduit ? 0 : 1;
    let vib = 0;
    if (survol && !reduit) {
      const dt = t - debutSurvol.current;
      vib = Math.sin(dt * 38) * 0.05 * Math.exp(-dt * 5);
    }
    g.position.set(
      position[0] + Math.sin(t * 0.06 + index * 1.7) * 0.45 * derive + vib,
      position[1] + Math.sin(t * 0.22 + index) * 0.22 * derive,
      position[2]
    );
    const echelle = (survol ? 1.09 : 1) * (0.6 + 0.4 * a);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, echelle, 8, delta));
    if (reduit && apparition.current < 1) invalidate();
  });

  const changerSurvol = (v: boolean) => {
    if (v && !survol) {
      debutSurvol.current = performance.now() / 1000;
      onSurvol(nuage.id);
    }
    setSurvol(v);
    invalidate();
  };

  const choisir = () => {
    if (glisseRef.current.bouge) return;
    changerSurvol(true);
    onChoisir(nuage.id);
  };

  const b: [number, number, number] = grand ? [3, 0.9, 1] : [1.7, 0.55, 0.6];

  return (
    <group ref={groupe} scale={0.6}>
      <Cloud
        seed={index * 11 + 3}
        segments={grand ? 26 : 14}
        bounds={b}
        volume={grand ? 4.2 : 2.5}
        smallestVolume={0.4}
        growth={grand ? 1.6 : 1.1}
        speed={reduit ? 0 : 0.12}
        fade={5}
        opacity={lu ? 0.95 : 0.85}
        color={couleur}
      />
      {grand && (
        <Cloud
          seed={99}
          segments={10}
          bounds={[4, 0.6, 0.8]}
          volume={2.6}
          position={[0, -1, -1]}
          speed={reduit ? 0 : 0.08}
          opacity={0.5}
          fade={5}
          color={couleur}
        />
      )}
      {/* Zone cliquable invisible */}
      <mesh
        scale={[b[0] * 1.4, b[1] * 2.6, b[2] * 1.6]}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType === "mouse") changerSurvol(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          changerSurvol(false);
          document.body.style.cursor = "";
        }}
        onClick={(e) => {
          e.stopPropagation();
          choisir();
        }}
      >
        <sphereGeometry args={[1, 12, 8]} />
        <meshBasicMaterial colorWrite={false} depthWrite={false} />
      </mesh>
      <Html center position={[0, grand ? -0.6 : -0.35, 1.5]} zIndexRange={[grand ? 30 : 20, 0]}>
        <Etiquette
          nuage={nuage}
          grand={grand}
          lu={lu}
          actif={survol}
          onChoisir={choisir}
          onSurvol={changerSurvol}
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
}: {
  portrait: boolean;
  glisseRef: MutableRefObject<Glisse>;
  cible: Point | null;
  reduit: boolean;
}) {
  const regard = useRef(new THREE.Vector3());
  const distance = portrait ? DISTANCE_CAMERA.portrait : DISTANCE_CAMERA.paysage;

  useFrame((state, delta) => {
    const camera = state.camera;
    const g = glisseRef.current;
    if (!g.actif) {
      g.x += g.vx;
      g.y += g.vy;
      g.vx *= 0.92;
      g.vy *= 0.92;
      if (Math.abs(g.vx) < 1e-4) g.vx = 0;
      if (Math.abs(g.vy) < 1e-4) g.vy = 0;
    }
    g.x = THREE.MathUtils.clamp(g.x, -LIMITE_X, LIMITE_X);
    g.y = THREE.MathUtils.clamp(g.y, -LIMITE_Y, LIMITE_Y);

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
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px, vitesse, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, py, vitesse, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pz, vitesse, delta);
    regard.current.set(
      THREE.MathUtils.damp(regard.current.x, rx, vitesse, delta),
      THREE.MathUtils.damp(regard.current.y, ry, vitesse, delta),
      THREE.MathUtils.damp(regard.current.z, rz, vitesse, delta)
    );
    camera.lookAt(regard.current);
    if (g.vx || g.vy || g.actif || Math.abs(camera.position.z - pz) > 0.01) state.invalidate();
  });
  return null;
}

// Mesure les images par seconde au démarrage : trop lent -> version 2D
function SondeFps({ onLent }: { onLent: () => void }) {
  const mesure = useRef({ debut: 0, images: 0, fini: false });
  useFrame((state) => {
    const m = mesure.current;
    if (m.fini) return;
    const t = state.clock.elapsedTime;
    if (t < 0.8) return;
    if (!m.debut) m.debut = t;
    m.images++;
    if (t - m.debut > 2.5) {
      m.fini = true;
      if (m.images / (t - m.debut) < 30) onLent();
    }
  });
  return null;
}
