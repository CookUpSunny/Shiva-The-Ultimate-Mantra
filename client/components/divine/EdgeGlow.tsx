import React, { useEffect } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { Divine } from "@/constants/divine";
import { LightTrail } from "@/components/divine/LightTrail";

/**
 * Light running round the edges of the screen while a session is live, with
 * a slow breathing glow behind it, so anyone who picks the phone back up can
 * tell at a glance that the mantra is still going.
 */
export function EdgeGlow({ active }: { active: boolean }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // Follow the display's rounded corners on Face ID iPhones.
  const radius = insets.bottom > 0 ? 52 : 6;
  const breathe = useSharedValue(0);
  const shown = useSharedValue(0);

  useEffect(() => {
    shown.value = withTiming(active ? 1 : 0, { duration: 900 });
    if (active) {
      breathe.value = withRepeat(
        withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }),
        -1,
        true,
      );
    } else {
      cancelAnimation(breathe);
    }
  }, [active, breathe, shown]);

  const wrapStyle = useAnimatedStyle(() => ({ opacity: shown.value }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + breathe.value * 0.5,
  }));

  const edge = "rgba(255, 170, 70, 0.42)";
  const inset = 3;

  return (
    <Animated.View
      style={[StyleSheet.absoluteFill, wrapStyle]}
      pointerEvents="none"
    >
      <Animated.View style={[StyleSheet.absoluteFill, glowStyle]}>
        <LinearGradient
          colors={[edge, "transparent"]}
          style={[styles.h, { top: 0 }]}
        />
        <LinearGradient
          colors={["transparent", edge]}
          style={[styles.h, { bottom: 0 }]}
        />
        <LinearGradient
          colors={[edge, "transparent"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.v, { left: 0 }]}
        />
        <LinearGradient
          colors={["transparent", edge]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.v, { right: 0 }]}
        />
      </Animated.View>
      <View style={{ position: "absolute", left: inset, top: inset }}>
        <LightTrail
          width={width - inset * 2}
          height={height - inset * 2}
          radius={radius - inset}
          period={9}
          length={0.16}
          stroke={2.5}
          active={active}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  h: { position: "absolute", left: 0, right: 0, height: 46 },
  v: { position: "absolute", top: 0, bottom: 0, width: 34 },
});
