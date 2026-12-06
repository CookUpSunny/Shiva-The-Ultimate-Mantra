import React, { useEffect } from "react";
import { View, type ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { Divine } from "@/constants/divine";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface LightTrailProps {
  width: number;
  height: number;
  radius: number;
  /** Seconds for one comet to travel all the way round. */
  period?: number;
  /** Comet length as a fraction of the perimeter. */
  length?: number;
  /** Width of the bright core line. */
  stroke?: number;
  /** Two comets chase each other from opposite sides. */
  twin?: boolean;
  color?: string;
  active?: boolean;
  style?: ViewStyle;
}

/**
 * A comet of light running round a rounded rectangle, drawn as layered
 * strokes so it glows without a blur filter. Used on the Play Mantra button
 * and around the screen edges while a session is live.
 */
export function LightTrail({
  width,
  height,
  radius,
  period = 4,
  length = 0.22,
  stroke = 2,
  twin = true,
  color = Divine.goldBright,
  active = true,
  style,
}: LightTrailProps) {
  // The shape is width x height; the canvas extends by pad on every side so
  // the glow can spill outside the shape. Set inset to pull the shape inward
  // (for the screen edge, where nothing outside is visible).
  const pad = stroke * 5;
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  const r = Math.min(radius, w / 2, h / 2);
  const perimeter = 2 * (w + h) - 8 * r + 2 * Math.PI * r;
  const seg = perimeter * length;

  const progress = useSharedValue(0);

  useEffect(() => {
    if (active) {
      progress.value = 0;
      progress.value = withRepeat(
        withTiming(1, { duration: period * 1000, easing: Easing.linear }),
        -1,
        false,
      );
    } else {
      cancelAnimation(progress);
    }
    return () => cancelAnimation(progress);
  }, [active, period, progress]);

  const propsA = useAnimatedProps(() => ({
    strokeDashoffset: -progress.value * perimeter,
  }));
  const propsB = useAnimatedProps(() => ({
    strokeDashoffset: -progress.value * perimeter - perimeter / 2,
  }));

  if (!width || !height) return null;

  const layers = [
    { w: stroke * 9, o: 0.07 },
    { w: stroke * 5, o: 0.16 },
    { w: stroke * 2.5, o: 0.4 },
    { w: stroke, o: 1 },
  ];
  const dash = `${seg} ${perimeter - seg}`;

  const comet = (props: typeof propsA, key: string) =>
    layers.map((l, i) => (
      <AnimatedRect
        key={`${key}${i}`}
        x={pad}
        y={pad}
        width={w}
        height={h}
        rx={r}
        ry={r}
        fill="none"
        stroke={i === layers.length - 1 ? "#FFFFFF" : `url(#trail)`}
        strokeOpacity={l.o}
        strokeWidth={l.w}
        strokeLinecap="round"
        strokeDasharray={dash}
        animatedProps={props}
      />
    ));

  return (
    <View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: -pad,
          top: -pad,
          width: w + pad * 2,
          height: h + pad * 2,
        },
        style,
      ]}
    >
      <Svg width={w + pad * 2} height={h + pad * 2}>
        <Defs>
          <LinearGradient id="trail" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color} />
            <Stop offset="0.5" stopColor={Divine.ember} />
            <Stop offset="1" stopColor={color} />
          </LinearGradient>
        </Defs>
        {/* faint resting border so the shape reads even between comets */}
        <Rect
          x={pad}
          y={pad}
          width={w}
          height={h}
          rx={r}
          ry={r}
          fill="none"
          stroke={color}
          strokeOpacity={0.28}
          strokeWidth={Math.max(1, stroke * 0.6)}
        />
        {comet(propsA, "a")}
        {twin ? comet(propsB, "b") : null}
      </Svg>
    </View>
  );
}
