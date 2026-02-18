import React, { useEffect } from "react";
import { View, StyleSheet, Image } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { AppColors } from "@/constants/theme";

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export default function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  const insets = useSafeAreaInsets();
  
  const logoScale = useSharedValue(0.5);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const doorLeftX = useSharedValue(0);
  const doorRightX = useSharedValue(0);
  const doorsOpacity = useSharedValue(1);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const completeAnimation = () => {
    onAnimationComplete();
  };

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) });
    logoScale.value = withSequence(
      withTiming(1.1, { duration: 600, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 400, easing: Easing.inOut(Easing.cubic) })
    );
    
    glowOpacity.value = withDelay(
      400,
      withSequence(
        withTiming(1, { duration: 600 }),
        withTiming(0.6, { duration: 400 }),
        withTiming(1, { duration: 400 })
      )
    );

    textOpacity.value = withDelay(800, withTiming(1, { duration: 600 }));

    doorLeftX.value = withDelay(
      2000,
      withTiming(-200, { duration: 1000, easing: Easing.inOut(Easing.cubic) }, () => {
        runOnJS(triggerHaptic)();
      })
    );
    doorRightX.value = withDelay(
      2000,
      withTiming(200, { duration: 1000, easing: Easing.inOut(Easing.cubic) })
    );
    doorsOpacity.value = withDelay(
      2800,
      withTiming(0, { duration: 400 }, () => {
        runOnJS(completeAnimation)();
      })
    );
  }, []);

  const logoAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const textAnimatedStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
  }));

  const leftDoorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: doorLeftX.value }],
    opacity: doorsOpacity.value,
  }));

  const rightDoorStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: doorRightX.value }],
    opacity: doorsOpacity.value,
  }));

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <LinearGradient
        colors={[AppColors.deepBlue, AppColors.background, "#050810"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.starsContainer}>
        {Array.from({ length: 30 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.star,
              {
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: Math.random() * 2 + 1,
                height: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.3,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.content}>
        <Animated.View style={[styles.glowContainer, glowAnimatedStyle]}>
          <View style={styles.glow} />
        </Animated.View>

        <Animated.View style={[styles.logoContainer, logoAnimatedStyle]}>
          <Image
            source={require("../assets/shiva-symbol.png")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.View style={textAnimatedStyle}>
          <ThemedText style={styles.title}>Shiva Meditation</ThemedText>
          <ThemedText style={styles.subtitle}>Begin your sacred journey</ThemedText>
        </Animated.View>
      </View>

      <Animated.View style={[styles.doorLeft, leftDoorStyle]}>
        <LinearGradient
          colors={["#1A2A4E", "#0D1526"]}
          style={styles.doorGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
        <View style={styles.doorPattern}>
          {Array.from({ length: 5 }).map((_, i) => (
            <View key={i} style={styles.doorLine} />
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.doorRight, rightDoorStyle]}>
        <LinearGradient
          colors={["#0D1526", "#1A2A4E"]}
          style={styles.doorGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
        <View style={styles.doorPattern}>
          {Array.from({ length: 5 }).map((_, i) => (
            <View key={i} style={styles.doorLine} />
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  starsContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  star: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  glowContainer: {
    position: "absolute",
    width: 300,
    height: 300,
    justifyContent: "center",
    alignItems: "center",
  },
  glow: {
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: AppColors.saffron,
    opacity: 0.35,
    shadowColor: AppColors.saffron,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.7,
    shadowRadius: 50,
    elevation: 20,
  },
  logoContainer: {
    marginBottom: 32,
  },
  logo: {
    width: 180,
    height: 180,
    borderRadius: 90,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: AppColors.textPrimary,
    textAlign: "center",
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 18,
    color: AppColors.saffron,
    textAlign: "center",
    fontStyle: "italic",
    letterSpacing: 2,
  },
  doorLeft: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "50%",
    zIndex: 20,
    overflow: "hidden",
  },
  doorRight: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    width: "50%",
    zIndex: 20,
    overflow: "hidden",
  },
  doorGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  doorPattern: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-evenly",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  doorLine: {
    height: 2,
    backgroundColor: AppColors.border,
    opacity: 0.5,
  },
});
