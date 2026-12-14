import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

interface IconProps {
  size?: number;
  color: string;
}

// Archimedean spiral, unwinding outward from the centre over ~2 turns.
const TURNS = 2.15;
const R0 = 0.6;
const GROWTH = 9.6;
function spiralPoint(t: number) {
  const th = t * TURNS * Math.PI * 2 - Math.PI / 2;
  const r = R0 + t * GROWTH;
  return { x: 12 + r * Math.cos(th), y: 12 + r * Math.sin(th) };
}
const SPIRAL_PATH = (() => {
  const steps = 120;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const { x, y } = spiralPoint(i / steps);
    d += `${i === 0 ? "M" : " L"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  return d;
})();
// Nodes along the line, growing as the path widens: steps on the journey.
const SPIRAL_NODES = [
  [0, 1.5],
  [0.2, 1.05],
  [0.36, 1.15],
  [0.52, 1.25],
  [0.67, 1.35],
  [0.8, 1.45],
  [0.92, 1.55],
  [1, 1.7],
].map(([t, r]) => ({ ...spiralPoint(t), r }));

/** Progress: a spiral line with nodes along it. */
export function NodeSpiralIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={SPIRAL_PATH}
        stroke={color}
        strokeWidth={1.3}
        strokeLinecap="round"
        fill="none"
        opacity={0.85}
      />
      {SPIRAL_NODES.map((n, i) => (
        <Circle key={i} cx={n.x} cy={n.y} r={n.r} fill={color} />
      ))}
    </Svg>
  );
}

/** Meditate: a seated figure in lotus pose, hands resting on the knees. */
export function MeditatorIcon({ size = 22, color }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <Circle cx={12} cy={4.4} r={2.3} />
      <Path d="M9.3 8.1 Q12 7.2 14.7 8.1 L14.1 14.6 Q12 15.5 9.9 14.6 Z" />
      <Path
        d="M9.5 8.7 Q7.2 10.6 6.8 13.4 Q6.6 15 8.2 15.3 M14.5 8.7 Q16.8 10.6 17.2 13.4 Q17.4 15 15.8 15.3"
        stroke={color}
        strokeWidth={1.7}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M2.8 17.8 Q3.8 15.4 8 15.5 Q12 16.6 16 15.5 Q20.2 15.4 21.2 17.8 Q21.6 19.7 18 20.1 Q12 20.9 6 20.1 Q2.4 19.7 2.8 17.8 Z" />
    </Svg>
  );
}
