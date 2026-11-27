"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ComponentProps, type ReactNode } from "react";

/** The WebGL scenes load in the browser only, after the page; the night panel shows meanwhile. */
const HeroSceneInner = dynamic(() => import("./HeroScene"), { ssr: false, loading: () => null });
const CrystalSceneInner = dynamic(() => import("./CrystalScene"), { ssr: false, loading: () => null });
const ExplodedSceneInner = dynamic(() => import("./ExplodedScene"), { ssr: false, loading: () => null });

/** A scene that fails (no WebGL, a lost context) leaves its panel as it is instead of breaking the page. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* the panel's gradient stays: nothing else to do */
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function useWebGL() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setOk(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setOk(false);
    }
  }, []);
  return ok;
}

/** The home figure: the whole cell, with a magnifier on the electrolyte's crystal structure. */
export function HeroScene() {
  const ok = useWebGL();
  return ok ? (
    <SceneBoundary>
      <HeroSceneInner />
    </SceneBoundary>
  ) : null;
}

/** The LLTO crystal on its own, in the inner-page headers. */
export function CrystalScene() {
  const ok = useWebGL();
  return ok ? (
    <SceneBoundary>
      <CrystalSceneInner />
    </SceneBoundary>
  ) : null;
}

export function ExplodedScene(props: ComponentProps<typeof ExplodedSceneInner>) {
  const ok = useWebGL();
  return ok ? (
    <SceneBoundary>
      <ExplodedSceneInner {...props} />
    </SceneBoundary>
  ) : null;
}
