import React, { useEffect, useMemo } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { Divine } from "@/constants/divine";

function Ember({
  x,
  size,
  delay,
  duration,
  rise,
  sway,
}: {
  x: number;
  size: number;
  delay: number;
  duration: number;
  rise: number;
  sway: number;
}) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false),
    );
  }, [t, delay, duration]);
  const style = useAnimatedStyle(() => ({
    opacity: Math.sin(t.value * Math.PI) * 0.9,
    transform: [
      { translateY: -t.value * rise },
      { translateX: Math.sin(t.value * Math.PI * 2) * sway },
    ],
  }));
  return (
    <Animated.View
      style={[
        styles.ember,
        {
          left: x,
          width: size,
          height: size,
          borderRadius: size / 2,
          shadowRadius: size * 2,
        },
        style,
      ]}
    />
  );
}

/** Slow golden sparks rising like sacred fire, for ambient light motion. */
export function Embers({ count = 16 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const embers = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n: number) =>
          (((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1) + 1) % 1;
        return {
          x: r(1) * width,
          size: 2 + r(2) * 3.5,
          delay: r(3) * 6000,
          duration: 7000 + r(4) * 7000,
          rise: height * (0.35 + r(5) * 0.45),
          sway: 8 + r(6) * 18,
        };
      }),
    [count, width, height],
  );
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {embers.map((e, i) => (
        <Ember key={i} {...e} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  ember: {
    position: "absolute",
    bottom: 40,
    backgroundColor: Divine.goldBright,
    shadowColor: Divine.ember,
    shadowOpacity: 1,
    shadowOffset: { width: 0, height: 0 },
  },
});
