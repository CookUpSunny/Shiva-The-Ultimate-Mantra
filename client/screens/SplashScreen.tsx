import React, { useEffect } from "react";
import { View, StyleSheet, Image, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  withRepeat,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export default function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  
  const silhouetteOpacity = useSharedValue(0);
  const silhouetteScale = useSharedValue(0.85);
  const glowIntensity = useSharedValue(0);
  const raysScale = useSharedValue(0.8);
  const raysOpacity = useSharedValue(0);
  const raysPulse = useSharedValue(1);
  const textOpacity = useSharedValue(0);
  const fadeOut = useSharedValue(1);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
  };

  const completeAnimation = () => {
    onAnimationComplete();
  };

  useEffect(() => {
    silhouetteOpacity.value = withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) });
    silhouetteScale.value = withTiming(1, { duration: 1500, easing: Easing.out(Easing.cubic) });

    raysOpacity.value = withDelay(
      600,
      withTiming(1, { duration: 1000, easing: Easing.out(Easing.cubic) }, () => {
        runOnJS(triggerHaptic)();
      })
    );
    raysScale.value = withDelay(
      600,
      withTiming(1.1, { duration: 1500, easing: Easing.out(Easing.cubic) })
    );

    glowIntensity.value = withDelay(
      800,
      withSequence(
        withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }),
        withRepeat(
          withSequence(
            withTiming(0.7, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
            withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) })
          ),
          -1,
          true
        )
      )
    );

    raysPulse.value = withDelay(
      1200,
      withRepeat(
        withSequence(
          withTiming(1.05, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.98, { duration: 2000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    textOpacity.value = withDelay(1500, withTiming(1, { duration: 800 }));

    fadeOut.value = withDelay(
      4500,
      withTiming(0, { duration: 500, easing: Easing.inOut(Easing.cubic) }, () => {
        runOnJS(completeAnimation)();
      })
    );
  }, []);

  const silhouetteStyle = useAnimatedStyle(() => ({
    opacity: silhouetteOpacity.value * fadeOut.value,
    transform: [{ scale: silhouetteScale.value }],
  }));

  const raysStyle = useAnimatedStyle(() => ({
    opacity: raysOpacity.value * fadeOut.value,
    transform: [{ scale: raysScale.value * raysPulse.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowIntensity.value * 0.6 * fadeOut.value,
  }));

  const outerGlowStyle = useAnimatedStyle(() => ({
    opacity: glowIntensity.value * 0.3 * fadeOut.value,
    transform: [{ scale: raysPulse.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value * fadeOut.value,
  }));

  const containerFadeStyle = useAnimatedStyle(() => ({
    opacity: fadeOut.value,
  }));

  return (
    <Animated.View style={[styles.container, containerFadeStyle]}>
      <View style={styles.backgroundFill} />

      <Animated.View style={[styles.outerGlow, outerGlowStyle]} />

      <Animated.View style={[styles.raysContainer, raysStyle]}>
        <LinearGradient
          colors={["rgba(255, 255, 255, 0.9)", "rgba(232, 201, 106, 0.6)", "rgba(212, 168, 67, 0.2)", "transparent"]}
          style={styles.rayGradient}
          start={{ x: 0.5, y: 0.45 }}
          end={{ x: 0.5, y: 0 }}
        />
        <LinearGradient
          colors={["rgba(255, 255, 255, 0.9)", "rgba(232, 201, 106, 0.6)", "rgba(212, 168, 67, 0.2)", "transparent"]}
          style={styles.rayGradient}
          start={{ x: 0.5, y: 0.45 }}
          end={{ x: 0.5, y: 1 }}
        />
        <LinearGradient
          colors={["rgba(255, 255, 255, 0.7)", "rgba(232, 201, 106, 0.4)", "transparent"]}
          style={styles.rayGradient}
          start={{ x: 0.5, y: 0.45 }}
          end={{ x: 0, y: 0 }}
        />
        <LinearGradient
          colors={["rgba(255, 255, 255, 0.7)", "rgba(232, 201, 106, 0.4)", "transparent"]}
          style={styles.rayGradient}
          start={{ x: 0.5, y: 0.45 }}
          end={{ x: 1, y: 0 }}
        />
        <LinearGradient
          colors={["rgba(255, 255, 255, 0.7)", "rgba(232, 201, 106, 0.4)", "transparent"]}
          style={styles.rayGradient}
          start={{ x: 0.5, y: 0.45 }}
          end={{ x: 0, y: 1 }}
        />
        <LinearGradient
          colors={["rgba(255, 255, 255, 0.7)", "rgba(232, 201, 106, 0.4)", "transparent"]}
          style={styles.rayGradient}
          start={{ x: 0.5, y: 0.45 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      <Animated.View style={[styles.centralGlow, glowStyle]} />

      <Animated.View style={[styles.silhouetteContainer, silhouetteStyle]}>
        <Image
          source={require("../assets/shiva-silhouette-splash.png")}
          style={styles.silhouetteImage}
          resizeMode="contain"
        />
      </Animated.View>

      <Animated.View style={[styles.textContainer, textStyle]}>
        <ThemedText style={styles.title}>Shiva Meditation</ThemedText>
        <ThemedText style={styles.subtitle}>Enter the Sacred Sanctuary</ThemedText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  backgroundFill: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#1A1000",
  },
  outerGlow: {
    position: "absolute",
    width: SCREEN_WIDTH * 2,
    height: SCREEN_HEIGHT * 2,
    left: -SCREEN_WIDTH * 0.5,
    top: -SCREEN_HEIGHT * 0.5,
    borderRadius: SCREEN_WIDTH,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
  },
  raysContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  rayGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  centralGlow: {
    position: "absolute",
    width: 300,
    height: 300,
    left: SCREEN_WIDTH / 2 - 150,
    top: SCREEN_HEIGHT * 0.35 - 150,
    borderRadius: 150,
    backgroundColor: "#FFFFFF",
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 80,
    elevation: 30,
  },
  silhouetteContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  silhouetteImage: {
    width: SCREEN_WIDTH * 0.95,
    height: SCREEN_HEIGHT * 0.75,
    marginTop: -SCREEN_HEIGHT * 0.05,
  },
  textContainer: {
    position: "absolute",
    bottom: 100,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  title: {
    fontSize: 34,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 8,
    letterSpacing: 2,
    textShadowColor: "rgba(212, 168, 67, 0.8)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(232, 201, 106, 0.9)",
    textAlign: "center",
    fontStyle: "italic",
    letterSpacing: 3,
    textShadowColor: "rgba(212, 168, 67, 0.5)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
});
