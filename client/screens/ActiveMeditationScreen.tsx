import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, Pressable, AppState, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { Audio } from "expo-av";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { recordMeditationSession, addMeditationToHistory } from "@/lib/storage";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type ActiveMeditationRouteProp = RouteProp<RootStackParamList, "ActiveMeditation">;

export default function ActiveMeditationScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<ActiveMeditationRouteProp>();
  const duration = route.params?.duration;

  const [isPlaying, setIsPlaying] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(duration ? duration * 60 : 0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  
  const pulseScale = useSharedValue(1);
  const playButtonScale = useSharedValue(1);
  const ring1Scale = useSharedValue(1);
  const ring2Scale = useSharedValue(1);
  const ring3Scale = useSharedValue(1);

  const startPulseAnimations = useCallback(() => {
    pulseScale.value = withRepeat(
      withTiming(1.1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    ring1Scale.value = withRepeat(
      withTiming(1.5, { duration: 4000, easing: Easing.out(Easing.ease) }),
      -1,
      true
    );
    ring2Scale.value = withRepeat(
      withTiming(1.6, { duration: 5000, easing: Easing.out(Easing.ease) }),
      -1,
      true
    );
    ring3Scale.value = withRepeat(
      withTiming(1.7, { duration: 6000, easing: Easing.out(Easing.ease) }),
      -1,
      true
    );
  }, [pulseScale, ring1Scale, ring2Scale, ring3Scale]);

  const stopPulseAnimations = useCallback(() => {
    cancelAnimation(pulseScale);
    cancelAnimation(ring1Scale);
    cancelAnimation(ring2Scale);
    cancelAnimation(ring3Scale);
    pulseScale.value = withTiming(1, { duration: 300 });
    ring1Scale.value = withTiming(1, { duration: 300 });
    ring2Scale.value = withTiming(1, { duration: 300 });
    ring3Scale.value = withTiming(1, { duration: 300 });
  }, [pulseScale, ring1Scale, ring2Scale, ring3Scale]);

  useEffect(() => {
    async function setupAudio() {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          staysActiveInBackground: true,
          playsInSilentModeIOS: true,
        });
      } catch (error) {
        console.log("Audio setup error:", error);
      }
    }
    setupAudio();
  }, []);

  useEffect(() => {
    startPulseAnimations();
    startTimeRef.current = Date.now();
    
    return () => {
      stopPulseAnimations();
    };
  }, [startPulseAnimations, stopPulseAnimations]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setElapsedTime(prev => prev + 1);
        if (duration) {
          setTimeRemaining(prev => {
            if (prev <= 1) {
              handleSessionComplete();
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, duration]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (nextAppState === "background" || nextAppState === "inactive") {
        setIsPlaying(false);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  const handleSessionComplete = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setIsPlaying(false);
    stopPulseAnimations();
    
    const sessionDuration = Math.ceil(elapsedTime / 60);
    if (sessionDuration >= 1) {
      await recordMeditationSession(sessionDuration);
      await addMeditationToHistory({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        duration: sessionDuration,
        completed: true,
      });
    }
    
    navigation.goBack();
  }, [elapsedTime, navigation, stopPulseAnimations]);

  const handleClose = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsPlaying(false);
    
    const sessionDuration = Math.ceil(elapsedTime / 60);
    if (sessionDuration >= 1) {
      await recordMeditationSession(sessionDuration);
      await addMeditationToHistory({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        duration: sessionDuration,
        completed: duration ? elapsedTime >= duration * 60 : true,
      });
    }
    
    navigation.goBack();
  }, [elapsedTime, duration, navigation]);

  const togglePlayPause = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsPlaying(prev => {
      if (prev) {
        stopPulseAnimations();
      } else {
        startPulseAnimations();
      }
      return !prev;
    });
  }, [startPulseAnimations, stopPulseAnimations]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: 2 - ring1Scale.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: 2 - ring2Scale.value,
  }));

  const ring3Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring3Scale.value }],
    opacity: 2 - ring3Scale.value,
  }));

  const playButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playButtonScale.value }],
  }));

  const handlePressIn = () => {
    playButtonScale.value = withSpring(0.9);
  };

  const handlePressOut = () => {
    playButtonScale.value = withSpring(1);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <LinearGradient
        colors={["#0D1526", AppColors.background, "#050810"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.starsContainer}>
        {Array.from({ length: 40 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.star,
              {
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: Math.random() * 3 + 1,
                height: Math.random() * 3 + 1,
                opacity: Math.random() * 0.6 + 0.2,
              },
            ]}
          />
        ))}
      </View>

      <Pressable
        onPress={handleClose}
        style={[styles.closeButton, { top: insets.top + Spacing.lg }]}
      >
        <Feather name="x" size={24} color={AppColors.textSecondary} />
      </Pressable>

      <View style={styles.content}>
        <ThemedText style={styles.mantraTitle}>Om Namah Shivaya</ThemedText>

        <View style={styles.timerContainer}>
          {duration ? (
            <>
              <ThemedText style={styles.timerLabel}>Time Remaining</ThemedText>
              <ThemedText style={styles.timerText}>{formatTime(timeRemaining)}</ThemedText>
            </>
          ) : (
            <>
              <ThemedText style={styles.timerLabel}>Elapsed Time</ThemedText>
              <ThemedText style={styles.timerText}>{formatTime(elapsedTime)}</ThemedText>
            </>
          )}
        </View>

        <View style={styles.playButtonContainer}>
          <Animated.View style={[styles.ring, styles.ring3, ring3Style]} />
          <Animated.View style={[styles.ring, styles.ring2, ring2Style]} />
          <Animated.View style={[styles.ring, styles.ring1, ring1Style]} />
          
          <Animated.View style={[styles.glowPulse, pulseAnimatedStyle]} />
          
          <AnimatedPressable
            onPress={togglePlayPause}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={[styles.playButton, playButtonAnimatedStyle]}
          >
            <LinearGradient
              colors={[AppColors.saffron, "#E55A2B"]}
              style={styles.playButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Feather 
                name={isPlaying ? "pause" : "play"} 
                size={48} 
                color="#FFFFFF" 
                style={isPlaying ? undefined : styles.playIconOffset}
              />
            </LinearGradient>
          </AnimatedPressable>
        </View>

        <ThemedText style={styles.instructionText}>
          {isPlaying ? "Breathe deeply and focus on the mantra" : "Tap to resume your meditation"}
        </ThemedText>
      </View>

      <Pressable onPress={handleClose} style={styles.endButton}>
        <ThemedText style={styles.endButtonText}>End Session</ThemedText>
      </Pressable>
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
  closeButton: {
    position: "absolute",
    right: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  mantraTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: AppColors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing["4xl"],
    letterSpacing: 1,
  },
  timerContainer: {
    alignItems: "center",
    marginBottom: Spacing["4xl"],
  },
  timerLabel: {
    fontSize: 14,
    color: AppColors.textSecondary,
    marginBottom: Spacing.xs,
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  timerText: {
    fontSize: 56,
    fontWeight: "300",
    color: AppColors.textPrimary,
    letterSpacing: 4,
  },
  playButtonContainer: {
    width: 200,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing["4xl"],
  },
  ring: {
    position: "absolute",
    borderRadius: 100,
    borderWidth: 1,
    borderColor: AppColors.saffron,
  },
  ring1: {
    width: 140,
    height: 140,
  },
  ring2: {
    width: 160,
    height: 160,
  },
  ring3: {
    width: 180,
    height: 180,
  },
  glowPulse: {
    position: "absolute",
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: AppColors.saffron,
    opacity: 0.2,
  },
  playButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    ...Shadows.saffronGlow,
  },
  playButtonGradient: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  playIconOffset: {
    marginLeft: 6,
  },
  instructionText: {
    fontSize: 16,
    color: AppColors.textSecondary,
    textAlign: "center",
    fontStyle: "italic",
  },
  endButton: {
    marginBottom: Spacing["2xl"],
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["2xl"],
    alignSelf: "center",
  },
  endButtonText: {
    fontSize: 16,
    color: AppColors.textSecondary,
    textDecorationLine: "underline",
  },
});
