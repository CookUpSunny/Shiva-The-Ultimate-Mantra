import React, { useEffect } from "react";
import { View, StyleSheet, Dimensions, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Svg, {
  Defs,
  RadialGradient,
  Stop,
  Circle,
  Polygon,
  G,
} from "react-native-svg";

import { ThemedText } from "@/components/ThemedText";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

const RAY_COUNT = 16;
const HALO_SIZE = 520;
const RAYS_SIZE = 620;
const INNER_GLOW_SIZE = 320;
const LOGO_SIZE = 280;

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export default function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  const imageOpacity = useSharedValue(0);
  const imageScale = useSharedValue(1.08);
  const textOpacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0.55);
  const shimmerOpacity = useSharedValue(0);
  const fadeOut = useSharedValue(1);

  // Logo
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(0.7);
  const logoBreathe = useSharedValue(1);
  const logoTilt = useSharedValue(0);
  const logoFloat = useSharedValue(0);

  // Halos & rays
  const haloOpacity = useSharedValue(0);
  const innerGlowOpacity = useSharedValue(0);
  const innerGlowScale = useSharedValue(0.85);
  const raysOpacity = useSharedValue(0);
  const raysRotation = useSharedValue(0);

  const hasCompleted = React.useRef(false);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const completeAnimation = () => {
    if (hasCompleted.current) return;
    hasCompleted.current = true;
    onAnimationComplete();
  };

  // Guaranteed minimum display time — Reanimated callbacks can be unreliable on web
  useEffect(() => {
    const timer = setTimeout(completeAnimation, 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Background image: fade in + slow Ken Burns until 4.4s, then hyper-zoom blast
    imageOpacity.value = withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) });
    imageScale.value = withSequence(
      withTiming(1.0, { duration: 4400, easing: Easing.out(Easing.quad) }),
      withTiming(5.5, { duration: 480, easing: Easing.in(Easing.cubic) })
    );

    overlayOpacity.value = withSequence(
      withTiming(0.55, { duration: 0 }),
      withDelay(600, withTiming(0.2, { duration: 1000, easing: Easing.out(Easing.cubic) }))
    );

    textOpacity.value = withDelay(
      1000,
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }, () => {
        runOnJS(triggerHaptic)();
      })
    );

    shimmerOpacity.value = withDelay(
      1600,
      withRepeat(
        withSequence(
          withTiming(0.5, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.15, { duration: 1400, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    // Halo: gentle fade in (no pulse — keeps the field calm)
    haloOpacity.value = withDelay(
      200,
      withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) })
    );

    // Inner glow: pulsing core that breathes with the logo
    innerGlowOpacity.value = withDelay(
      300,
      withSequence(
        withTiming(0.9, { duration: 1000, easing: Easing.out(Easing.cubic) }),
        withRepeat(
          withSequence(
            withTiming(0.55, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
            withTiming(0.95, { duration: 1600, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        )
      )
    );
    innerGlowScale.value = withDelay(
      300,
      withSequence(
        withTiming(1.0, { duration: 1000, easing: Easing.out(Easing.cubic) }),
        withRepeat(
          withSequence(
            withTiming(1.18, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
            withTiming(1.0, { duration: 1600, easing: Easing.inOut(Easing.sin) })
          ),
          -1,
          true
        )
      )
    );

    // Sunburst rays: fade in + slow continuous rotation (~24s per turn)
    raysOpacity.value = withDelay(
      400,
      withTiming(0.55, { duration: 1500, easing: Easing.out(Easing.cubic) })
    );
    raysRotation.value = withRepeat(
      withTiming(360, { duration: 24000, easing: Easing.linear }),
      -1,
      false
    );

    // 3D logo: graceful fade-in with elegant scale-up
    logoOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 1100, easing: Easing.out(Easing.cubic) })
    );
    logoScale.value = withDelay(
      400,
      withTiming(1, { duration: 1300, easing: Easing.out(Easing.back(1.4)) })
    );

    // Continuous gentle breathing for the logo
    logoBreathe.value = withDelay(
      1500,
      withRepeat(
        withSequence(
          withTiming(1.04, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
          withTiming(1.0, { duration: 1800, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );

    // 3D tilt: gentle Y-axis rocking for true dimensional feel
    logoTilt.value = withDelay(
      1500,
      withRepeat(
        withSequence(
          withTiming(8, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
          withTiming(-8, { duration: 2400, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );

    // Subtle vertical float
    logoFloat.value = withDelay(
      1500,
      withRepeat(
        withSequence(
          withTiming(-6, { duration: 2200, easing: Easing.inOut(Easing.sin) }),
          withTiming(6, { duration: 2200, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        true
      )
    );

    // At 4.4s: fade everything out as the zoom rockets in
    fadeOut.value = withDelay(
      4400,
      withTiming(0, { duration: 480, easing: Easing.in(Easing.cubic) }, () => {
        runOnJS(completeAnimation)();
      })
    );
  }, []);

  const imageStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value * fadeOut.value,
    transform: [{ scale: imageScale.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value * fadeOut.value,
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value * fadeOut.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value * fadeOut.value,
  }));

  const haloStyle = useAnimatedStyle(() => ({
    opacity: haloOpacity.value * fadeOut.value,
  }));

  const innerGlowStyle = useAnimatedStyle(() => ({
    opacity: innerGlowOpacity.value * fadeOut.value,
    transform: [{ scale: innerGlowScale.value }],
  }));

  const raysStyle = useAnimatedStyle(() => ({
    opacity: raysOpacity.value * fadeOut.value,
    transform: [{ rotate: `${raysRotation.value}deg` }],
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value * fadeOut.value,
    transform: [
      { perspective: 1000 },
      { translateY: logoFloat.value },
      { scale: logoScale.value * logoBreathe.value },
      { rotateY: `${logoTilt.value}deg` },
    ],
  }));

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../assets/shiva-cosmic-splash.png")}
        style={[styles.image, imageStyle]}
        resizeMode="cover"
      />

      <Animated.View style={[styles.darkOverlay, overlayStyle]} />
      <Animated.View style={[styles.shimmerOverlay, shimmerStyle]} />

      <View style={styles.logoContainer} pointerEvents="none">
        {/* Soft outer radial halo */}
        <Animated.View style={[styles.halo, haloStyle]}>
          <Svg width={HALO_SIZE} height={HALO_SIZE} viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id="haloGrad" cx="50" cy="50" r="50" fx="50" fy="50">
                <Stop offset="0" stopColor="#FFE3A8" stopOpacity="0.55" />
                <Stop offset="0.35" stopColor="#FFB23E" stopOpacity="0.28" />
                <Stop offset="0.7" stopColor="#FF8A2A" stopOpacity="0.10" />
                <Stop offset="1" stopColor="#FF8A2A" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="50" cy="50" r="50" fill="url(#haloGrad)" />
          </Svg>
        </Animated.View>

        {/* Slowly rotating sunburst rays */}
        <Animated.View style={[styles.rays, raysStyle]}>
          <Svg width={RAYS_SIZE} height={RAYS_SIZE} viewBox="-100 -100 200 200">
            <Defs>
              <RadialGradient id="rayGrad" cx="0" cy="0" r="100" fx="0" fy="0">
                <Stop offset="0" stopColor="#FFE9B0" stopOpacity="0" />
                <Stop offset="0.25" stopColor="#FFD278" stopOpacity="0.85" />
                <Stop offset="1" stopColor="#FFB23E" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <G>
              {Array.from({ length: RAY_COUNT }).map((_, i) => {
                const angle = (i * 360) / RAY_COUNT;
                return (
                  <Polygon
                    key={i}
                    points="-2,0 2,0 0.7,-95 -0.7,-95"
                    fill="url(#rayGrad)"
                    transform={`rotate(${angle})`}
                  />
                );
              })}
            </G>
          </Svg>
        </Animated.View>

        {/* Pulsing inner core glow */}
        <Animated.View style={[styles.innerGlow, innerGlowStyle]}>
          <Svg width={INNER_GLOW_SIZE} height={INNER_GLOW_SIZE} viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id="coreGrad" cx="50" cy="50" r="50" fx="50" fy="50">
                <Stop offset="0" stopColor="#FFFBEB" stopOpacity="0.95" />
                <Stop offset="0.3" stopColor="#FFD278" stopOpacity="0.7" />
                <Stop offset="0.7" stopColor="#FFB23E" stopOpacity="0.25" />
                <Stop offset="1" stopColor="#FFB23E" stopOpacity="0" />
              </RadialGradient>
            </Defs>
            <Circle cx="50" cy="50" r="50" fill="url(#coreGrad)" />
          </Svg>
        </Animated.View>

        {/* The 3D Trishul */}
        <Animated.Image
          source={require("../assets/shiva-trishul-logo.png")}
          style={[styles.logo, logoStyle]}
          resizeMode="contain"
        />
      </View>

      <Animated.View style={[styles.textContainer, textStyle]}>
        <ThemedText style={styles.title}>Shiva Meditation</ThemedText>
        <View style={styles.divider} />
        <ThemedText style={styles.subtitle}>Enter the Sacred Sanctuary</ThemedText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050510",
    overflow: "hidden",
  },
  image: {
    position: "absolute",
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    top: 0,
    left: 0,
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000",
  },
  shimmerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(100, 60, 200, 0.18)",
  },
  logoContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  halo: {
    position: "absolute",
    width: HALO_SIZE,
    height: HALO_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  rays: {
    position: "absolute",
    width: RAYS_SIZE,
    height: RAYS_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  innerGlow: {
    position: "absolute",
    width: INNER_GLOW_SIZE,
    height: INNER_GLOW_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    ...Platform.select({
      ios: {
        shadowColor: "#FFB23E",
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 28,
      },
      android: {},
    }),
  },
  textContainer: {
    position: "absolute",
    bottom: 90,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: 3,
    textShadowColor: "rgba(255, 196, 100, 0.85)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  divider: {
    width: 60,
    height: 1.5,
    backgroundColor: "rgba(255, 210, 120, 0.7)",
    marginVertical: 10,
    borderRadius: 2,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(255, 220, 170, 0.92)",
    textAlign: "center",
    fontStyle: "italic",
    letterSpacing: 3,
    textShadowColor: "rgba(255, 160, 60, 0.6)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
});
