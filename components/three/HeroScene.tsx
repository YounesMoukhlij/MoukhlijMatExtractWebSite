"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cell } from "./Cell";
import { Crystal } from "./CrystalScene";
import { Lights } from "./Lights";
import { useSceneState } from "./useSceneState";
import { useI18n } from "@/components/i18n";

/**
 * The home figure, drawn like a multiscale figure in a paper: the whole solid-state cell (copper collector,
 * lithium-metal anode, solid electrolyte, composite cathode, aluminium collector), slightly pulled apart so every
 * layer shows, and a magnifier from the electrolyte to its crystal structure (LLTO), where Li⁺ hops between
 * vacant A sites. Orthographic, matte, no glow; it sways rather than spins, so the callout keeps its geometry.
 */

const INSET = { x: -2.3, y: -2.72, r: 1.0 }; // in cell units, from the cell's centre
const CELL_EXTENT = 5.1; // the cell's width on screen, in cell units

function tangentPoints(px: number, py: number, cx: number, cy: number, r: number): [number, number, number, number] | null {
  const dx = px - cx;
  const dy = py - cy;
  const d = Math.hypot(dx, dy);
  if (d <= r) return null;
  const base = Math.atan2(dy, dx);
  const a = Math.acos(r / d);
  return [cx + r * Math.cos(base + a), cy + r * Math.sin(base + a), cx + r * Math.cos(base - a), cy + r * Math.sin(base - a)];
}

function Figure({ animate, caption }: { animate: boolean; caption: React.RefObject<HTMLDivElement | null> }) {
  const { camera, size, pointer } = useThree();
  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const f = camera.zoom; // pixels per scene unit (orthographic)
  const narrow = size.width < 1024;
  const d = narrow ? Math.min(size.width * 0.8, 340) : Math.min(size.width * 0.33, size.height * 0.6);
  const s = d / f / CELL_EXTENT;
  const cx = (narrow ? 0 : size.width * 0.245 * (rtl ? -1 : 1)) / f;
  const cy = (narrow ? size.height / 2 - 240 : size.height * 0.1) / f;
  const ix = INSET.x * (rtl ? -1 : 1);

  const rig = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const sway = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const probe = useRef<THREE.Object3D>(null);
  const marker = useRef<THREE.Mesh>(null);
  const time = useRef(0);
  const v = useMemo(() => new THREE.Vector3(), []);

  const callout = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(12), 3));
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.4 }));
    l.frustumCulled = false;
    return l;
  }, []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (animate) time.current += dt;
    const t = time.current;
    if (sway.current) sway.current.rotation.y = -0.62 + Math.sin(t * 0.18) * 0.28;
    if (spin.current && animate) spin.current.rotation.y += dt * 0.12;
    if (tilt.current) {
      tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, 0.4 + (animate ? pointer.y * -0.06 : 0), 2.5, dt);
      tilt.current.rotation.z = THREE.MathUtils.damp(tilt.current.rotation.z, animate ? pointer.x * 0.04 : 0, 2.5, dt);
    }

    // the callout: from a point on the electrolyte's edge, tangent to the magnifier's circle
    if (!narrow && probe.current && rig.current) {
      rig.current.worldToLocal(probe.current.getWorldPosition(v));
      const tp = tangentPoints(v.x, v.y, ix, INSET.y, INSET.r);
      const pos = callout.geometry.getAttribute("position") as THREE.BufferAttribute;
      if (tp) {
        pos.setXYZ(0, v.x, v.y, 5);
        pos.setXYZ(1, tp[0], tp[1], 5);
        pos.setXYZ(2, v.x, v.y, 5);
        pos.setXYZ(3, tp[2], tp[3], 5);
        pos.needsUpdate = true;
      }
      if (marker.current) marker.current.position.set(v.x, v.y, 5.1);
    }

    // the caption sits under the magnifier
    if (!narrow && caption.current && rig.current) {
      v.set(ix, INSET.y - INSET.r - 0.18, 0);
      rig.current.localToWorld(v).project(camera);
      caption.current.style.transform = `translate3d(${(((v.x + 1) / 2) * size.width).toFixed(1)}px, ${(((1 - v.y) / 2) * size.height).toFixed(1)}px, 0) translateX(-50%)`;
      caption.current.style.opacity = "1";
    }
  });

  // the canvas is measured after the first render: draw nothing until it has a size
  if (!(d > 0)) return null;
  return (
    <group ref={rig} position={[cx, cy, 0]} scale={s}>
      <group ref={tilt} rotation={[0.4, 0, 0]}>
        <group ref={sway} rotation-y={-0.62}>
          <Cell explode={0.32} ionCount={26} animate={animate} probe={probe} probeSide={rtl ? "right" : "left"} />
        </group>
      </group>

      {!narrow && (
        <>
          <primitive object={callout} />
          <mesh ref={marker}>
            <ringGeometry args={[0.07, 0.085, 32]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.8} />
          </mesh>
          <group position={[ix, INSET.y, 6]}>
            {/* the magnifier: a dark disc, a hairline rim, and the crystal inside */}
            <mesh position-z={-2}>
              <circleGeometry args={[INSET.r, 72]} />
              <meshBasicMaterial color="#0c1530" transparent opacity={0.82} />
            </mesh>
            <mesh position-z={2}>
              <ringGeometry args={[INSET.r - 0.014, INSET.r, 96]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
            </mesh>
            <group rotation={[0.42, 0, 0]} scale={0.52}>
              <group ref={spin} rotation-y={-0.6}>
                <Crystal n={2} animate={animate} maxHops={2} />
              </group>
            </group>
          </group>
        </>
      )}
    </group>
  );
}

export default function HeroScene() {
  const { ref, visible, reduced } = useSceneState<HTMLDivElement>();
  const animate = visible && !reduced;
  const caption = useRef<HTMLDivElement>(null);
  const { t } = useI18n();
  return (
    <div ref={ref} className="absolute inset-0" aria-hidden="true">
      <Canvas
        orthographic
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 40], zoom: 100, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={animate ? "always" : "demand"}
        style={{ pointerEvents: "none" }}
        eventSource={typeof document !== "undefined" ? (document.body as HTMLElement) : undefined}
        eventPrefix="client"
      >
        <Lights />
        <hemisphereLight args={["#e6edff", "#1b2547", 0.35]} />
        <Figure animate={animate} caption={caption} />
      </Canvas>
      <div ref={caption} className="pointer-events-none absolute left-0 top-0 hidden whitespace-nowrap text-center opacity-0 lg:block">
        <p dir="ltr" className="text-[0.8rem] text-white/85">
          Li<sub>3x</sub>La<sub>2/3−x</sub>TiO<sub>3</sub>
        </p>
        <p className="mt-0.5 text-[0.7rem] text-white/50">{t.home.layers.electrolyte[0]}</p>
      </div>
    </div>
  );
}
