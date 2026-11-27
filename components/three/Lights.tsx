"use client";

import { Environment, Lightformer } from "@react-three/drei";

/** Studio light built in the scene (no HDR file to download): a soft top bank, a cool rim, a warm fill. Matte, no coloured glow. */
export function Lights() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 7, 4]} intensity={1.6} />
      <Environment resolution={256} frames={1}>
        <Lightformer intensity={2.2} position={[0, 6, -1]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
        <Lightformer intensity={1.4} color="#dfe7ff" position={[-6, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={0.9} color="#f5ead0" position={[6, -1, 1]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer intensity={0.8} position={[0, -5, 3]} rotation-x={-Math.PI / 2} scale={[10, 4, 1]} />
      </Environment>
    </>
  );
}
