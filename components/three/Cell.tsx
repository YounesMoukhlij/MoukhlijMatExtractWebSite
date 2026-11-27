"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Edges, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * A solid-state cell, edge-on: copper current collector, lithium-metal anode, ceramic solid electrolyte (its
 * framework atoms drawn as a lattice), composite cathode, aluminium current collector. Lithium ions hop from
 * site to site through the electrolyte — rest, jump, rest — from the anode to the cathode.
 */

export type LayerKey = "cu" | "anode" | "electrolyte" | "cathode" | "al";

const W = 3.2;
const D = 3.2;
const LAYERS: { key: LayerKey; h: number }[] = [
  { key: "cu", h: 0.07 },
  { key: "anode", h: 0.3 },
  { key: "electrolyte", h: 1.0 },
  { key: "cathode", h: 0.6 },
  { key: "al", h: 0.07 },
];
const H = Object.fromEntries(LAYERS.map((l) => [l.key, l.h])) as Record<LayerKey, number>;

function layerCenters(explode: number): Record<LayerKey, number> {
  const gap = 0.05 + explode * 0.8;
  const total = LAYERS.reduce((s, l) => s + l.h, 0) + gap * (LAYERS.length - 1);
  let y = total / 2;
  const out = {} as Record<LayerKey, number>;
  for (const l of LAYERS) {
    out[l.key] = y - l.h / 2;
    y -= l.h + gap;
  }
  return out;
}

/** A small deterministic generator, so the cell looks the same on every visit. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const smooth = (x: number) => x * x * (3 - 2 * x);

/** The site's charge yellow: the Li⁺ ions, and the outline of the layer being pointed at. No glow. */
const HIGHLIGHT = "#f3e68c";

/* The electrolyte: a lattice of framework atoms, and ions hopping through the sites between them. ----------- */

const NX = 6;
const NZ = 6;
const LEVELS = 6; // ion sites from top (anode side) to bottom (cathode side)

function Electrolyte({ ionCount, highlighted, animate }: { ionCount: number; highlighted: boolean; animate: boolean }) {
  const h = H.electrolyte;
  const span = W * 0.78;
  const step = span / (NX - 1);

  const framework = useMemo(() => {
    const pts: [number, number, number][] = [];
    const levels = 3;
    for (let i = 0; i < NX; i++)
      for (let k = 0; k < NZ; k++)
        for (let j = 0; j < levels; j++)
          pts.push([-span / 2 + i * step, -h / 2 + 0.16 + (j * (h - 0.32)) / (levels - 1), -span / 2 + k * step]);
    return pts;
  }, [h, span, step]);

  const siteX = (i: number) => -span / 2 + (i + 0.5) * step; // ion sites sit between framework columns
  const siteY = (lvl: number) => h / 2 - 0.08 - (lvl * (h - 0.16)) / (LEVELS - 1);

  const ions = useMemo(() => {
    const r = rng(7);
    return Array.from({ length: ionCount }, () => {
      const ix = Math.floor(r() * (NX - 1));
      const iz = Math.floor(r() * (NZ - 1));
      const lvl = Math.floor(r() * (LEVELS - 1));
      return {
        ix, iz, lvl,
        from: new THREE.Vector3(siteX(ix), siteY(lvl), siteX(iz)),
        to: new THREE.Vector3(siteX(ix), siteY(lvl + 1), siteX(iz)),
        t: r(),
        dur: 0.9 + r() * 1.1,
        rand: r,
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ionCount]);

  const frameRef = useRef<THREE.InstancedMesh>(null);
  const ionRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const placed = useRef(false);

  useFrame((_, dt) => {
    if (!placed.current && frameRef.current) {
      framework.forEach((p, i) => {
        dummy.position.set(...p);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        frameRef.current!.setMatrixAt(i, dummy.matrix);
      });
      frameRef.current.instanceMatrix.needsUpdate = true;
      placed.current = true;
    }
    if (!ionRef.current) return;
    const step_ = Math.min(dt, 0.05);
    ions.forEach((ion, i) => {
      if (animate) ion.t += step_ / ion.dur;
      if (ion.t >= 1) {
        ion.t = 0;
        ion.from.copy(ion.to);
        ion.lvl += 1;
        if (ion.lvl >= LEVELS - 1) {
          // reached the cathode side: a new ion leaves the anode
          ion.ix = Math.floor(ion.rand() * (NX - 1));
          ion.iz = Math.floor(ion.rand() * (NZ - 1));
          ion.lvl = 0;
          ion.from.set(siteX(ion.ix), siteY(0), siteX(ion.iz));
        }
        const dx = Math.floor(ion.rand() * 3) - 1;
        const dz = Math.floor(ion.rand() * 3) - 1;
        ion.ix = Math.min(NX - 2, Math.max(0, ion.ix + dx));
        ion.iz = Math.min(NZ - 2, Math.max(0, ion.iz + dz));
        ion.to.set(siteX(ion.ix), siteY(ion.lvl + 1), siteX(ion.iz));
        ion.dur = 0.9 + ion.rand() * 1.1;
      }
      // rest at the site for most of the time, then a quick hop
      const rest = 0.6;
      const p = ion.t < rest ? 0 : smooth((ion.t - rest) / (1 - rest));
      dummy.position.lerpVectors(ion.from, ion.to, p);
      dummy.position.x += Math.sin(Math.PI * p) * 0.06;
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      ionRef.current!.setMatrixAt(i, dummy.matrix);
    });
    ionRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <RoundedBox args={[W, h, D]} radius={0.05} smoothness={3} renderOrder={2}>
        <meshStandardMaterial
          color="#cfdcf0"
          transparent
          opacity={highlighted ? 0.24 : 0.14}
          roughness={0.6}
          metalness={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
        <Edges threshold={20} color={highlighted ? HIGHLIGHT : "#ffffff"} transparent opacity={highlighted ? 0.95 : 0.35} />
      </RoundedBox>
      <instancedMesh ref={frameRef} args={[undefined, undefined, framework.length]}>
        <sphereGeometry args={[0.05, 14, 14]} />
        <meshStandardMaterial color="#8ea3c4" roughness={0.4} metalness={0.2} transparent opacity={0.75} />
      </instancedMesh>
      <instancedMesh ref={ionRef} args={[undefined, undefined, ions.length]}>
        <sphereGeometry args={[0.085, 16, 16]} />
        <meshStandardMaterial color={HIGHLIGHT} roughness={0.45} />
      </instancedMesh>
    </group>
  );
}

/* The cathode: a dark composite studded with active-material particles. ---------------------------------- */

function Cathode({ highlighted }: { highlighted: boolean }) {
  const h = H.cathode;
  const ref = useRef<THREE.InstancedMesh>(null);
  const particles = useMemo(() => {
    const r = rng(42);
    const out: { p: [number, number, number]; s: number }[] = [];
    for (let i = 0; i < 150; i++) {
      const face = r();
      let p: [number, number, number];
      if (face < 0.45) p = [(r() - 0.5) * W * 0.96, h / 2 - 0.02 + r() * 0.04, (r() - 0.5) * D * 0.96];
      else if (face < 0.72) p = [(r() - 0.5) * W * 0.96, (r() - 0.5) * h * 0.85, (r() < 0.5 ? -1 : 1) * (D / 2 - 0.02)];
      else p = [(r() < 0.5 ? -1 : 1) * (W / 2 - 0.02), (r() - 0.5) * h * 0.85, (r() - 0.5) * D * 0.96];
      out.push({ p, s: 0.45 + r() * 0.5 });
    }
    return out;
  }, [h]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const placed = useRef(false);
  useFrame(() => {
    if (placed.current || !ref.current) return;
    particles.forEach(({ p, s }, i) => {
      dummy.position.set(...p);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    placed.current = true;
  });
  return (
    <group>
      <RoundedBox args={[W, h, D]} radius={0.05} smoothness={3}>
        <meshStandardMaterial
          color="#262c3f"
          roughness={0.75}
          metalness={0.15}
          emissive={HIGHLIGHT}
          emissiveIntensity={highlighted ? 0.1 : 0}
        />
        <Edges threshold={20} color={highlighted ? HIGHLIGHT : "#ffffff"} transparent opacity={highlighted ? 0.95 : 0.16} />
      </RoundedBox>
      <instancedMesh ref={ref} args={[undefined, undefined, particles.length]}>
        <icosahedronGeometry args={[0.085, 1]} />
        <meshStandardMaterial color="#b9875e" roughness={0.5} metalness={0.3} flatShading />
      </instancedMesh>
    </group>
  );
}

/* The whole cell. ------------------------------------------------------------------------------------- */

/* Labels sit just past the corner that faces right once the cell is turned (rotation-y ≈ −0.62), at mid-depth,
   so each one lines up with the middle of its own layer instead of overlapping the slab. */
const LABEL_AT: [number, number, number] = [W / 2 + 0.2, 0, -D / 2 + 0.2];

export type CellProps = {
  explode?: number;
  highlight?: LayerKey | null;
  /** Filled with one point per layer, where its label points; the scene draws the labels itself, in the page. */
  anchors?: React.RefObject<Partial<Record<LayerKey, THREE.Object3D | null>>>;
  ionCount?: number;
  animate?: boolean;
  /** Set to a point on the electrolyte's front face, where a magnifying callout can start. */
  probe?: React.RefObject<THREE.Object3D | null>;
  /** which visible face the probe sits on: the left-front one, or the right-front one (right-to-left pages) */
  probeSide?: "left" | "right";
};

export function Cell({ explode = 0, highlight = null, anchors, ionCount = 30, animate = true, probe, probeSide = "left" }: CellProps) {
  const current = useRef(explode);
  const groups = {
    cu: useRef<THREE.Group>(null),
    anode: useRef<THREE.Group>(null),
    electrolyte: useRef<THREE.Group>(null),
    cathode: useRef<THREE.Group>(null),
    al: useRef<THREE.Group>(null),
  };
  const initial = useMemo(() => layerCenters(explode), []); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, dt) => {
    current.current = animate ? THREE.MathUtils.damp(current.current, explode, 2.4, dt) : explode;
    const c = layerCenters(current.current);
    (Object.keys(groups) as LayerKey[]).forEach((k) => {
      if (groups[k].current) groups[k].current!.position.y = c[k];
    });
  });

  const label = (k: LayerKey) =>
    anchors && (
      <object3D
        position={LABEL_AT}
        ref={(o: THREE.Object3D | null) => {
          if (anchors.current) anchors.current[k] = o;
        }}
      />
    );

  return (
    <group>
      <group ref={groups.cu} position-y={initial.cu}>
        <RoundedBox args={[W, H.cu, D]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#c9774a" metalness={1} roughness={0.28} />
        </RoundedBox>
        {label("cu")}
      </group>
      <group ref={groups.anode} position-y={initial.anode}>
        <RoundedBox args={[W, H.anode, D]} radius={0.05} smoothness={3}>
          <meshStandardMaterial
            color="#c9ced6"
            metalness={0.9}
            roughness={0.22}
            emissive={HIGHLIGHT}
            emissiveIntensity={highlight === "anode" ? 0.1 : 0}
          />
          <Edges threshold={20} color={highlight === "anode" ? HIGHLIGHT : "#ffffff"} transparent opacity={highlight === "anode" ? 0.95 : 0.16} />
        </RoundedBox>
        {label("anode")}
      </group>
      <group ref={groups.electrolyte} position-y={initial.electrolyte}>
        <Electrolyte ionCount={ionCount} highlighted={highlight === "electrolyte"} animate={animate} />
        {label("electrolyte")}
        {probe && <object3D ref={probe} position={probeSide === "left" ? [-W * 0.22, 0, D / 2] : [W / 2, 0, D * 0.22]} />}
      </group>
      <group ref={groups.cathode} position-y={initial.cathode}>
        <Cathode highlighted={highlight === "cathode"} />
        {label("cathode")}
      </group>
      <group ref={groups.al} position-y={initial.al}>
        <RoundedBox args={[W, H.al, D]} radius={0.02} smoothness={2}>
          <meshStandardMaterial color="#dfe3e8" metalness={1} roughness={0.32} />
        </RoundedBox>
        {label("al")}
      </group>
    </group>
  );
}
