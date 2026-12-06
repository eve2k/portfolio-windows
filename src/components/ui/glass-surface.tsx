import { LiquidGlass } from "./liquid-glass";
import { useReducedMotion } from "motion/react";

export function GlassSurface({ radius = 24 }: { radius?: number }) {
  const reduceMotion = useReducedMotion();

  return (
    <LiquidGlass
      aria-hidden="true"
      className="glass-surface"
      radius={radius}
      scale={reduceMotion ? 0 : 40}
      aberration={reduceMotion ? 0 : 8}
      bevelDepth={16}
      tint={0.08}
    />
  );
}
