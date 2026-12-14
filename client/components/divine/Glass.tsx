import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { BlurView } from "expo-blur";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useTheme } from "@/lib/theme-context";

// iOS 26+ gets Apple's real Liquid Glass. Older iOS and web get a frosted
// blur. Android's blur is costly and patchy, so it gets a deep translucent tint.
const NATIVE_GLASS = Platform.OS === "ios" && isLiquidGlassAvailable();
const CAN_BLUR = Platform.OS === "ios" || Platform.OS === "web";

export type GlassTone = "dark" | "gold";

interface GlassSurfaceProps {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Corner radius. Also read from style.borderRadius when omitted. */
  radius?: number;
  /** "gold" warms the tint and the rim, for chosen or primary items. */
  tone?: GlassTone;
  /** Blur strength for the frosted fallback (0–100). */
  intensity?: number;
  pointerEvents?: ViewStyle["pointerEvents"];
  testID?: string;
}

/**
 * A frosted glass panel: blur of whatever is behind, a soft tint, a light
 * sheen across the top, and a thin bright rim. Lay content out with `style`
 * exactly as with a View.
 */
export function GlassSurface({
  children,
  style,
  radius,
  tone = "dark",
  intensity = 38,
  pointerEvents,
  testID,
}: GlassSurfaceProps) {
  const flat = StyleSheet.flatten(style) ?? {};
  const r = radius ?? (flat.borderRadius as number | undefined) ?? 20;
  const gold = tone === "gold";
  const { isDark } = useTheme();
  const light = !isDark && !gold;

  return (
    <View
      style={[
        styles.base,
        { borderRadius: r },
        style,
        { backgroundColor: "transparent" },
      ]}
      pointerEvents={pointerEvents}
      testID={testID}
    >
      <View
        style={[
          StyleSheet.absoluteFill,
          { borderRadius: r, overflow: "hidden" },
        ]}
        pointerEvents="none"
      >
        {NATIVE_GLASS ? (
          <GlassView
            style={StyleSheet.absoluteFill}
            glassEffectStyle="regular"
            colorScheme={light ? "light" : "dark"}
            tintColor={
              gold
                ? "rgba(242,194,107,0.22)"
                : light
                  ? "rgba(255,250,240,0.4)"
                  : "rgba(16,11,30,0.5)"
            }
          />
        ) : CAN_BLUR ? (
          <BlurView
            intensity={intensity}
            tint={light ? "light" : "dark"}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundColor: gold
                ? "rgba(242,194,107,0.13)"
                : light
                  ? NATIVE_GLASS
                    ? "transparent"
                    : CAN_BLUR
                      ? "rgba(255,250,240,0.55)"
                      : "rgba(255,250,240,0.92)"
                  : NATIVE_GLASS
                    ? "transparent"
                    : CAN_BLUR
                      ? "rgba(16,11,28,0.58)"
                      : "rgba(18,13,32,0.9)",
            },
          ]}
        />
        {/* Light catching the top of the glass. */}
        <LinearGradient
          colors={[
            gold
              ? "rgba(255,232,180,0.22)"
              : light
                ? "rgba(255,255,255,0.5)"
                : "rgba(255,255,255,0.12)",
            "rgba(255,255,255,0.02)",
            "transparent",
          ]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.rim,
          {
            borderRadius: r,
            borderColor: gold
              ? "rgba(255,227,163,0.5)"
              : light
                ? "rgba(180,140,80,0.22)"
                : "rgba(255,240,220,0.16)",
            borderTopColor: gold
              ? "rgba(255,236,190,0.75)"
              : light
                ? "rgba(255,255,255,0.9)"
                : "rgba(255,245,230,0.3)",
          },
        ]}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

/**
 * Drop-in glass background for an existing card: render it as the card's
 * first child (and drop the card's own backgroundColor). Pass the card's
 * style as `of` so the glass follows its corner radius.
 */
export function GlassBackdrop({
  of,
  radius,
  tone,
}: {
  of?: StyleProp<ViewStyle>;
  radius?: number;
  tone?: GlassTone;
}) {
  const flat = StyleSheet.flatten(of) ?? {};
  const r = radius ?? (flat.borderRadius as number | undefined) ?? 20;
  return (
    <GlassSurface
      style={[StyleSheet.absoluteFill, styles.flat]}
      radius={r}
      tone={tone}
      pointerEvents="none"
    />
  );
}

interface GlassButtonProps extends Omit<PressableProps, "style" | "children"> {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  radius?: number;
  tone?: GlassTone;
}

/** A glass button that dips and springs back when pressed. */
export function GlassButton({
  children,
  style,
  radius,
  tone,
  onPressIn,
  onPressOut,
  ...rest
}: GlassButtonProps) {
  const press = useSharedValue(0);
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - press.value * 0.04 }],
    opacity: 1 - press.value * 0.12,
  }));
  const flat = StyleSheet.flatten(style) ?? {};
  const { flex, width, alignSelf, margin, marginTop, marginBottom, ...inner } =
    flat;

  return (
    <Animated.View
      style={[
        { flex, width, alignSelf, margin, marginTop, marginBottom },
        anim,
      ]}
    >
      <Pressable
        {...rest}
        onPressIn={(e) => {
          press.value = withTiming(1, { duration: 90 });
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          press.value = withSpring(0, { damping: 9, stiffness: 260 });
          onPressOut?.(e);
        }}
      >
        <GlassSurface style={inner} radius={radius} tone={tone}>
          {children}
        </GlassSurface>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  flat: { shadowOpacity: 0 },
  rim: {
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
});
