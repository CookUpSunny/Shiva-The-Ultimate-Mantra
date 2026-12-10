import React, { useEffect, useState } from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { LightTrail } from "@/components/divine/LightTrail";
import { Divine, DivineFonts } from "@/constants/divine";

interface GlowButtonProps {
  label: string;
  icon?: keyof typeof Feather.glyphMap;
  onPress: () => void;
  height?: number;
  style?: ViewStyle;
  testID?: string;
}

/** The Play Mantra button: molten gold, a breathing halo, and light running round its edge. */
export function GlowButton({
  label,
  icon = "play",
  onPress,
  height = 64,
  style,
  testID,
}: GlowButtonProps) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  const press = useSharedValue(1);
  const halo = useSharedValue(0);
  const sheen = useSharedValue(-1);

  useEffect(() => {
    halo.value = withRepeat(
      withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
    sheen.value = withRepeat(
      withTiming(2, { duration: 3600, easing: Easing.inOut(Easing.cubic) }),
      -1,
      false,
    );
  }, [halo, sheen]);

  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: press.value }],
  }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.35 + halo.value * 0.45,
    transform: [
      { scaleX: 1 + halo.value * 0.04 },
      { scaleY: 1 + halo.value * 0.18 },
    ],
  }));
  const sheenStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sheen.value * size.w }, { rotate: "18deg" }],
  }));

  const r = height / 2;

  return (
    <Animated.View style={[{ height }, style, pressStyle]}>
      <Animated.View
        style={[styles.halo, { borderRadius: r }, haloStyle]}
        pointerEvents="none"
      />
      <Pressable
        onPress={onPress}
        onPressIn={() => (press.value = withSpring(0.96))}
        onPressOut={() => (press.value = withSpring(1))}
        onLayout={(e) =>
          setSize({
            w: e.nativeEvent.layout.width,
            h: e.nativeEvent.layout.height,
          })
        }
        style={[styles.body, { borderRadius: r, height }]}
        accessibilityRole="button"
        accessibilityLabel={label}
        testID={testID}
      >
        <LinearGradient
          colors={["#FFE7B0", "#F2B95A", "#C9842B", "#8F5418"]}
          locations={[0, 0.35, 0.75, 1]}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          style={[
            styles.sheen,
            { height: height * 3, top: -height },
            sheenStyle,
          ]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={["transparent", "rgba(255,255,255,0.55)", "transparent"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <View style={styles.row}>
          <View style={styles.iconDisc}>
            <Feather
              name={icon}
              size={18}
              color={Divine.goldBright}
              style={icon === "play" ? { marginLeft: 2 } : null}
            />
          </View>
          <ThemedText
            style={styles.label}
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.3}
          >
            {label}
          </ThemedText>
        </View>
      </Pressable>
      {size.w ? (
        <LightTrail
          width={size.w}
          height={size.h}
          radius={r}
          period={3.6}
          length={0.2}
          stroke={2}
        />
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  halo: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 170, 60, 0.35)",
    shadowColor: Divine.ember,
    shadowOpacity: 1,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 0 },
  },
  body: {
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 240, 200, 0.7)",
  },
  sheen: { position: "absolute", left: 0, width: 70 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 24,
  },
  iconDisc: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#2A1606",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: DivineFonts.display,
    fontSize: 19,
    letterSpacing: 2.5,
    color: "#2A1606",
    flexShrink: 1,
  },
});
