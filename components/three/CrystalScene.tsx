"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useSceneState } from "./useSceneState";

/**
 * A solid electrolyte drawn the way a crystal structure is drawn in a paper: LLTO, Li₃ₓLa₂/₃₋ₓ□₁/₃₋₂ₓTiO₃, as the
 * A-site-disordered cubic perovskite (Pm-3m) of quenched samples. Corner-sharing TiO₆ octahedra (translucent, with
 * their edges), O at the shared corners, and the A sites between them — La, Li or vacant (□). Li⁺ moves only by
 * hopping into a neighbouring vacant A site, straight through the square window of four O; each hop leaves a
 * dotted trace and moves the vacancy back to where the ion came from. Orthographic camera, matte light, no glow.
 */

export const crystalColors = {
  octahedron: "#8fa8d8",
  octahedronEdge: "#d3ddf0",
  ti: "#7486ad",
  o: "#df7a68",
  la: "#b3a3d4",
  li: "#f3e68c",
  vacancy: "#ffffff",
  cell: "#ffffff",
};

type V3 = [number, number, number];
type Occ = "La" | "Li" | "V";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const smooth = (x: number) => x * x * (3 - 2 * x);

/** n×n×n perovskite cells (lattice parameter = 1), centred on the origin. */
function buildCrystal(n: number, seed: number) {
  const r = rng(seed);
  const h = n / 2;
  const ti: V3[] = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) ti.push([i + 0.5 - h, j + 0.5 - h, k + 0.5 - h]);

  // O at the corners the octahedra share (the face centres of the A-site cubes)
  const oMap = new Map<string, V3>();
  for (const [x, y, z] of ti)
    for (const d of [-0.5, 0.5])
      for (const p of [[x + d, y, z], [x, y + d, z], [x, y, z + d]] as V3[]) oMap.set(p.map((v) => v.toFixed(2)).join(","), p);
  const o = [...oMap.values()];

  const m = n + 1;
  const idx = (i: number, j: number, k: number) => (i * m + j) * m + k;
  const a: V3[] = [];
  const neighbours: number[][] = [];
  for (let i = 0; i < m; i++)
    for (let j = 0; j < m; j++)
      for (let k = 0; k < m; k++) {
        a.push([i - h, j - h, k - h]);
        const nb: number[] = [];
        if (i > 0) nb.push(idx(i - 1, j, k));
        if (i < n) nb.push(idx(i + 1, j, k));
        if (j > 0) nb.push(idx(i, j - 1, k));
        if (j < n) nb.push(idx(i, j + 1, k));
        if (k > 0) nb.push(idx(i, j, k - 1));
        if (k < n) nb.push(idx(i, j, k + 1));
        neighbours.push(nb);
      }

  // x ≈ 0.11, the composition of the best conductors: Li 0.33, La 0.56, vacancies 0.11 per A site
  const nV = Math.max(2, Math.round(a.length * 0.11));
  const nLi = Math.round(a.length * 0.33);
  const occ: Occ[] = a.map((_, i) => (i < nV ? "V" : i < nV + nLi ? "Li" : "La"));
  for (let i = occ.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [occ[i], occ[j]] = [occ[j], occ[i]];
  }
  return { ti, o, a, neighbours, occ, r };
}

const TRAILS = 14;
const TRAIL_LIFE = 7; // seconds a hop's trace stays on screen
const HOP = 0.75; // seconds a hop takes

type Hop = { li: number; vac: number; from: number; to: number; t: number; trail: number };

export function Crystal({ n, animate, maxHops }: { n: number; animate: boolean; maxHops: number }) {
  const data = useMemo(() => buildCrystal(n, 23), [n]);
  const { ti, o, a, neighbours } = data;

  // who sits where, and what is moving; mutated every frame, never re-rendered
  const sim = useMemo(() => {
    const li: number[] = [];
    const vac: number[] = [];
    const la: number[] = [];
    data.occ.forEach((s, i) => (s === "Li" ? li : s === "V" ? vac : la).push(i));
    return { occ: [...data.occ], li, vac, la, hops: [] as Hop[], busy: new Set<number>(), wait: 0.4, nextTrail: 0, time: 0 };
  }, [data]);

  const octaEdges = useMemo(() => {
    const e = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.5, 0)).getAttribute("position").array as Float32Array;
    const out = new Float32Array(e.length * ti.length);
    ti.forEach(([x, y, z], t) => {
      for (let i = 0; i < e.length; i += 3) {
        out[t * e.length + i] = e[i] + x;
        out[t * e.length + i + 1] = e[i + 1] + y;
        out[t * e.length + i + 2] = e[i + 2] + z;
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(out, 3));
    return g;
  }, [ti]);

  const cellBox = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(n, n, n)), [n]);
  const unitCell = useMemo(() => {
    const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1));
    g.translate(-n / 2 + 0.5, -n / 2 + 0.5, -n / 2 + 0.5);
    return g;
  }, [n]);

  const trails = useMemo(
    () =>
      Array.from({ length: TRAILS }, () => {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
        const line = new THREE.Line(
          g,
          new THREE.LineDashedMaterial({ color: crystalColors.li, dashSize: 0.07, gapSize: 0.055, transparent: true, opacity: 0, depthWrite: false }),
        );
        line.frustumCulled = false;
        line.userData = { born: -Infinity, done: true };
        return line;
      }),
    [],
  );

  const group = useRef<THREE.Group>(null);
  const tiRef = useRef<THREE.InstancedMesh>(null);
  const octaRef = useRef<THREE.InstancedMesh>(null);
  const oRef = useRef<THREE.InstancedMesh>(null);
  const laRef = useRef<THREE.InstancedMesh>(null);
  const liRef = useRef<THREE.InstancedMesh>(null);
  const vacRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), w: new THREE.Vector3(), q: new THREE.Quaternion() }), []);

  useLayoutEffect(() => {
    const place = (mesh: THREE.InstancedMesh | null, pts: V3[]) => {
      if (!mesh) return;
      pts.forEach((p, i) => {
        dummy.position.set(...p);
        dummy.quaternion.identity();
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
    place(tiRef.current, ti);
    place(octaRef.current, ti);
    place(oRef.current, o);
    place(laRef.current, sim.la.map((i) => a[i]));
  }, [a, dummy, o, sim, ti]);

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (animate) sim.time += dt;

    // start a hop now and then: a vacancy next to a Li that is not already moving
    if (animate) {
      sim.wait -= dt;
      if (sim.wait <= 0 && sim.hops.length < maxHops) {
        sim.wait = 0.35 + data.r() * 0.6;
        const free = sim.vac.map((s, k) => ({ s, k })).filter(({ s }) => !sim.busy.has(s));
        for (let tries = 0; tries < free.length; tries++) {
          const { s: to, k: vac } = free[Math.floor(data.r() * free.length)];
          const from = neighbours[to].filter((nb) => sim.occ[nb] === "Li" && !sim.busy.has(nb));
          if (!from.length) continue;
          const f = from[Math.floor(data.r() * from.length)];
          const trail = sim.nextTrail;
          sim.nextTrail = (sim.nextTrail + 1) % TRAILS;
          trails[trail].userData = { born: sim.time, done: false };
          sim.hops.push({ li: sim.li.indexOf(f), vac, from: f, to, t: 0, trail });
          sim.busy.add(f).add(to);
          break;
        }
      }
    }

    // advance the hops; finish the ones that have arrived
    for (const hop of sim.hops) if (animate) hop.t = Math.min(1, hop.t + dt / HOP);
    for (const hop of sim.hops.filter((hp) => hp.t >= 1)) {
      sim.occ[hop.to] = "Li";
      sim.occ[hop.from] = "V";
      sim.li[hop.li] = hop.to;
      sim.vac[hop.vac] = hop.from;
      sim.busy.delete(hop.from);
      sim.busy.delete(hop.to);
      trails[hop.trail].userData.done = true;
    }
    sim.hops = sim.hops.filter((hp) => hp.t < 1);

    // Li ions: at their site, or on their way through the O₄ window
    const moving = new Map(sim.hops.map((hp) => [hp.li, hp]));
    if (liRef.current) {
      sim.li.forEach((site, i) => {
        const hop = moving.get(i);
        if (hop) dummy.position.lerpVectors(tmp.v.set(...a[hop.from]), tmp.w.set(...a[hop.to]), smooth(hop.t));
        else dummy.position.set(...a[site]);
        dummy.quaternion.identity();
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        liRef.current!.setMatrixAt(i, dummy.matrix);
        if (hop) {
          const pos = trails[hop.trail].geometry.getAttribute("position") as THREE.BufferAttribute;
          pos.setXYZ(0, ...a[hop.from]);
          pos.setXYZ(1, dummy.position.x, dummy.position.y, dummy.position.z);
          pos.needsUpdate = true;
          trails[hop.trail].computeLineDistances();
        }
      });
      liRef.current.instanceMatrix.needsUpdate = true;
    }

    // vacancies: open rings facing the camera; the one being filled closes as the empty one opens
    if (vacRef.current && group.current) {
      group.current.getWorldQuaternion(tmp.q).invert().multiply(camera.quaternion);
      const filling = new Map(sim.hops.map((hp) => [hp.vac, hp]));
      sim.vac.forEach((site, k) => {
        const hop = filling.get(k);
        const p = hop ? smooth(hop.t) : 1;
        dummy.position.set(...(hop ? (p < 0.5 ? a[hop.to] : a[hop.from]) : a[site]));
        dummy.quaternion.copy(tmp.q);
        dummy.scale.setScalar(hop ? Math.max(0.001, Math.abs(1 - 2 * p)) : 1);
        dummy.updateMatrix();
        vacRef.current!.setMatrixAt(k, dummy.matrix);
      });
      vacRef.current.instanceMatrix.needsUpdate = true;
    }

    // traces fade out over a few seconds
    for (const line of trails) {
      const age = sim.time - line.userData.born;
      (line.material as THREE.LineDashedMaterial).opacity = age < TRAIL_LIFE ? 0.85 * (1 - age / TRAIL_LIFE) : 0;
    }

  });

  return (
    <group ref={group}>
      <lineSegments geometry={cellBox}>
        <lineBasicMaterial color={crystalColors.cell} transparent opacity={0.22} />
      </lineSegments>
      <lineSegments geometry={unitCell}>
        <lineBasicMaterial color={crystalColors.cell} transparent opacity={0.7} />
      </lineSegments>
      <instancedMesh ref={tiRef} args={[undefined, undefined, ti.length]}>
        <sphereGeometry args={[0.06, 16, 16]} />
        <meshStandardMaterial color={crystalColors.ti} roughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={octaRef} args={[undefined, undefined, ti.length]} renderOrder={2}>
        <octahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial color={crystalColors.octahedron} roughness={0.7} flatShading transparent opacity={0.3} depthWrite={false} side={THREE.DoubleSide} />
      </instancedMesh>
      <lineSegments geometry={octaEdges}>
        <lineBasicMaterial color={crystalColors.octahedronEdge} transparent opacity={0.42} />
      </lineSegments>
      <instancedMesh ref={oRef} args={[undefined, undefined, o.length]}>
        <sphereGeometry args={[0.068, 18, 18]} />
        <meshStandardMaterial color={crystalColors.o} roughness={0.55} />
      </instancedMesh>
      <instancedMesh ref={laRef} args={[undefined, undefined, sim.la.length]}>
        <sphereGeometry args={[0.135, 24, 24]} />
        <meshStandardMaterial color={crystalColors.la} roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={liRef} args={[undefined, undefined, sim.li.length]} frustumCulled={false}>
        <sphereGeometry args={[0.105, 20, 20]} />
        <meshStandardMaterial color={crystalColors.li} roughness={0.45} />
      </instancedMesh>
      <instancedMesh ref={vacRef} args={[undefined, undefined, sim.vac.length]} frustumCulled={false}>
        <ringGeometry args={[0.085, 0.105, 40]} />
        <meshBasicMaterial color={crystalColors.vacancy} transparent opacity={0.6} side={THREE.DoubleSide} depthWrite={false} />
      </instancedMesh>
      {trails.map((line, i) => (
        <primitive key={i} object={line} />
      ))}
    </group>
  );
}

/** Sizes and places the crystal in a page header, tilts it like a textbook drawing, and turns it slowly. */
function Rig({ animate }: { animate: boolean }) {
  const tilt = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const { camera, pointer, size } = useThree();
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const f = camera.zoom; // pixels per scene unit, with an orthographic camera
  const n = 2;
  const d = Math.min(size.width * 0.72, size.height * 0.8);
  const scale = d / f / (n * 1.75);
  const x = (size.width * 0.08 * (rtl ? -1 : 1)) / f;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (spin.current && animate) spin.current.rotation.y += dt * 0.07;
    if (tilt.current) {
      tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, 0.42 + (animate ? pointer.y * -0.08 : 0), 2.5, dt);
      tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, animate ? pointer.x * 0.05 : 0, 2.5, dt);
    }
  });

  // the canvas is measured after the first render: draw nothing until it has a size
  if (!(d > 0)) return null;
  return (
    <group position={[x, 0, 0]} scale={scale}>
      <group ref={tilt} rotation={[0.42, 0, 0]}>
        <group ref={spin} rotation-y={-0.6}>
          <Crystal n={n} animate={animate} maxHops={2} />
        </group>
      </group>
    </group>
  );
}

/** The crystal on its own, for the inner-page headers (the home hero shows it in the magnifier of the cell). */
export default function CrystalScene() {
  const { ref, visible, reduced } = useSceneState<HTMLDivElement>();
  const animate = visible && !reduced;
  return (
    <div ref={ref} className="absolute inset-0" aria-hidden="true">
      <Canvas
        orthographic
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 40], zoom: 100, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={animate ? "always" : "demand"}
        style={{ pointerEvents: "none" }}
        eventSource={typeof document !== "undefined" ? (document.body as HTMLElement) : undefined}
        eventPrefix="client"
      >
        <CrystalLights />
        <Rig animate={animate} />
      </Canvas>
    </div>
  );
}

/** Matte light for the crystal: no environment map, nothing metallic to reflect. */
export function CrystalLights() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <hemisphereLight args={["#e6edff", "#1b2547", 0.7]} />
      <directionalLight position={[3, 6, 8]} intensity={1.25} />
    </>
  );
}
