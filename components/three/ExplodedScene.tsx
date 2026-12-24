"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Cell, type LayerKey } from "./Cell";
import { Lights } from "./Lights";
import { useSceneState } from "./useSceneState";

const defaultLabels: Partial<Record<LayerKey, { title: string; note: string }>> = {
  cu: { title: "Current collector", note: "copper" },
  anode: { title: "Anode", note: "lithium metal, graphite, Si alloys…" },
  electrolyte: { title: "Solid electrolyte", note: "garnets, sulfides, halides…" },
  cathode: { title: "Cathode", note: "layered oxides, olivines…" },
  al: { title: "Current collector", note: "aluminium" },
};

function Turntable({ children, animate }: { children: React.ReactNode; animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  // a tall, narrow canvas (phones): a smaller cell further left leaves room for the labels on its right
  const portrait = viewport.aspect < 1;
  const scale = Math.min(0.95, viewport.width / (portrait ? 7.6 : 8.6));
  const shift = portrait ? 0.2 : 0.16;
  useFrame((state) => {
    if (ref.current && animate) ref.current.rotation.y = -0.62 + Math.sin(state.clock.elapsedTime * 0.25) * 0.22;
  });
  return (
    <group scale={scale} position={[-viewport.width * shift, -0.1, 0]}>
      <group rotation={[0.42, 0, 0]}>
        <group ref={ref} rotation-y={-0.62}>
          {children}
        </group>
      </group>
    </group>
  );
}

type Anchors = Partial<Record<LayerKey, THREE.Object3D | null>>;
type LabelEls = Partial<Record<LayerKey, HTMLDivElement | null>>;

/**
 * Moves each label (ordinary page elements over the canvas) to its layer's point on screen, every frame. Not drei's
 * <Html>: that gives each label its own React root, whose teardown throws when the page is left under React 19.
 */
function LabelTracker({ anchors, els }: { anchors: React.RefObject<Anchors>; els: React.RefObject<LabelEls> }) {
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera, size }) => {
    for (const [k, obj] of Object.entries(anchors.current ?? {}) as [LayerKey, THREE.Object3D | null][]) {
      const el = els.current?.[k];
      if (!obj || !el) continue;
      obj.getWorldPosition(v).project(camera);
      const x = ((v.x + 1) / 2) * size.width;
      const y = ((1 - v.y) / 2) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translateY(-50%)`;
      el.style.opacity = "1";
    }
  });
  return null;
}

/** The cell pulled apart into its layers when it scrolls into view; the layer named by `highlight` lights up. */
export default function ExplodedScene({
  highlight,
  labels = defaultLabels,
}: {
  highlight: LayerKey | null;
  labels?: Partial<Record<LayerKey, { title: string; note: string }>>;
}) {
  const { ref, visible, reduced } = useSceneState<HTMLDivElement>();
  const animate = visible && !reduced;
  // pull the cell apart the first time it is seen, and leave it apart
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (visible) setSeen(true);
  }, [visible]);
  const anchors = useRef<Anchors>({});
  const els = useRef<LabelEls>({});
  return (
    <div ref={ref} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.4, 11], fov: 34 }}
        gl={{ antialias: true, alpha: true }}
        frameloop={animate ? "always" : "demand"}
      >
        <Lights />
        <Turntable animate={animate}>
          <Cell explode={seen || reduced ? 1 : 0.1} highlight={highlight} anchors={anchors} ionCount={22} animate={animate} />
        </Turntable>
        <LabelTracker anchors={anchors} els={els} />
      </Canvas>
      {(Object.entries(labels) as [LayerKey, { title: string; note: string }][]).map(([k, l]) => (
        <div
          key={k}
          ref={(el) => {
            els.current[k] = el;
          }}
          dir="auto"
          className={`pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-[12px] leading-tight opacity-0 transition-[background-color,color,opacity] ${
            highlight === k ? "bg-charge text-charge-ink" : "bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md"
          }`}
        >
          <span className="font-medium">{l.title}</span>
          <span className={`hidden sm:inline ${highlight === k ? "text-charge-ink/75" : "text-white/60"}`}> · {l.note}</span>
        </div>
      ))}
    </div>
  );
}
