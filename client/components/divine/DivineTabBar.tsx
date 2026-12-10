import React, { useEffect } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Divine } from "@/constants/divine";

const BAR_H = 66;
const SIDE = 14;
const BOUNCY = { damping: 11, stiffness: 260, mass: 0.7 };

function TabItem({
  focused,
  label,
  icon,
  onPress,
  onLongPress,
  testID,
}: {
  focused: boolean;
  label: string;
  icon: (color: string) => React.ReactNode;
  onPress: () => void;
  onLongPress: () => void;
  testID?: string;
}) {
  const lift = useSharedValue(focused ? 1 : 0);
  const squash = useSharedValue(1);

  useEffect(() => {
    lift.value = withSpring(focused ? 1 : 0, BOUNCY);
  }, [focused, lift]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -lift.value * 4 },
      { scale: (1 + lift.value * 0.14) * squash.value },
    ],
  }));
  const labelStyle = useAnimatedStyle(() => ({
    opacity: 0.6 + lift.value * 0.4,
    transform: [{ translateY: -lift.value * 2 }],
  }));

  const color = focused ? Divine.goldBright : "rgba(255,240,215,0.6)";

  return (
    <Pressable
      onPress={() => {
        squash.value = withSequence(
          withTiming(0.78, { duration: 90 }),
          withSpring(1, { damping: 6, stiffness: 320 }),
        );
        onPress();
      }}
      onLongPress={onLongPress}
      style={styles.item}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={label}
      testID={testID}
    >
      <Animated.View style={iconStyle}>{icon(color)}</Animated.View>
      <Animated.Text
        style={[styles.label, { color }, labelStyle]}
        numberOfLines={1}
        allowFontScaling={false}
      >
        {label}
      </Animated.Text>
    </Pressable>
  );
}

/**
 * A floating glass bar: a glowing gold lens springs between tabs and the
 * icons bounce as they are chosen.
 */
export function DivineTabBar({
  state,
  descriptors,
  navigation,
}: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const barW = width - SIDE * 2;
  const tabW = barW / state.routes.length;
  const bottomGap = Math.max(insets.bottom - 8, 12);

  const x = useSharedValue(state.index * tabW);
  const stretch = useSharedValue(1);

  useEffect(() => {
    x.value = withSpring(state.index * tabW, BOUNCY);
    stretch.value = withSequence(
      withTiming(1.35, { duration: 120 }),
      withSpring(1, BOUNCY),
    );
  }, [state.index, tabW, x, stretch]);

  const lensStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { scaleX: stretch.value }],
  }));

  return (
    <View
      style={[styles.wrap, { height: BAR_H + bottomGap + 6 }]}
      pointerEvents="box-none"
    >
      <View
        style={[styles.bar, { left: SIDE, right: SIDE, bottom: bottomGap }]}
      >
        {Platform.OS === "ios" ? (
          <BlurView
            intensity={55}
            tint="dark"
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        <View style={[StyleSheet.absoluteFill, styles.tint]} />
        <Animated.View
          style={[styles.lens, { width: tabW }, lensStyle]}
          pointerEvents="none"
        >
          <View style={styles.lensInner}>
            <LinearGradient
              colors={["rgba(255,227,163,0.32)", "rgba(242,194,107,0.12)"]}
              style={StyleSheet.absoluteFill}
            />
          </View>
          <View style={styles.lensDot} />
        </Animated.View>
        {state.routes.map((route, i) => {
          const { options } = descriptors[route.key];
          const focused = state.index === i;
          const label =
            typeof options.title === "string" ? options.title : route.name;
          return (
            <TabItem
              key={route.key}
              focused={focused}
              label={label}
              testID={options.tabBarButtonTestID}
              icon={(color) =>
                options.tabBarIcon?.({ focused, color, size: 22 })
              }
              onPress={() => {
                const event = navigation.emit({
                  type: "tabPress",
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  Haptics.selectionAsync().catch(() => {});
                  navigation.navigate(route.name, route.params);
                }
              }}
              onLongPress={() =>
                navigation.emit({ type: "tabLongPress", target: route.key })
              }
            />
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0 },
  bar: {
    position: "absolute",
    height: BAR_H,
    borderRadius: BAR_H / 2,
    flexDirection: "row",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(242,194,107,0.32)",
    shadowColor: "#000",
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  tint: {
    backgroundColor:
      Platform.OS === "ios" ? "rgba(10,7,18,0.55)" : "rgba(10,7,18,0.94)",
  },
  lens: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  lensInner: {
    position: "absolute",
    top: 7,
    bottom: 7,
    left: 6,
    right: 6,
    borderRadius: (BAR_H - 14) / 2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,227,163,0.45)",
  },
  lensDot: {
    position: "absolute",
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Divine.goldBright,
    shadowColor: Divine.ember,
    shadowOpacity: 1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 0 },
  },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: 3 },
  label: { fontSize: 10.5, fontWeight: "700", letterSpacing: 0.3 },
});
