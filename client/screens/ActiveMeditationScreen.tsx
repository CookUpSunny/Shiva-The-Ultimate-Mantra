import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, Pressable, AppState, Platform, Modal, ScrollView, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { usePaymentSheet } from "@stripe/stripe-react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
  FadeIn,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { recordMeditationSession, addMeditationToHistory } from "@/lib/storage";
import { apiRequest } from "@/lib/query-client";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const DONATION_AMOUNTS = [1, 3, 5, 10];

const MANTRA_ENGLISH = "I bow to Lord Shiva, the auspicious one, the source of all that is good, the destroyer of all sins and suffering.";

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
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState(5);
  const [donationLoading, setDonationLoading] = useState(false);
  const [donationSuccess, setDonationSuccess] = useState(false);

  const { initPaymentSheet, presentPaymentSheet } = usePaymentSheet();
  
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

  const saveAndShowComplete = useCallback(async (completed: boolean) => {
    setIsPlaying(false);
    stopPulseAnimations();
    
    const sessionDuration = Math.ceil(elapsedTime / 60);
    if (sessionDuration >= 1) {
      await recordMeditationSession(sessionDuration);
      await addMeditationToHistory({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        duration: sessionDuration,
        completed,
      });
    }
    
    setShowCompleteModal(true);
  }, [elapsedTime, stopPulseAnimations]);

  const handleSessionComplete = useCallback(async () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await saveAndShowComplete(true);
  }, [saveAndShowComplete]);

  const handleClose = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const completed = duration ? elapsedTime >= duration * 60 : true;
    await saveAndShowComplete(completed);
  }, [elapsedTime, duration, saveAndShowComplete]);

  const handleDismissComplete = useCallback(() => {
    setShowCompleteModal(false);
    navigation.goBack();
  }, [navigation]);

  const handleDonate = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setDonationLoading(true);

    try {
      const res = await apiRequest("POST", "/api/donate", { amount: selectedAmount });
      const { clientSecret } = await res.json();

      const { error: initError } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        merchantDisplayName: "Shiva Meditation",
        applePay: {
          merchantCountryCode: "US",
        },
        googlePay: {
          merchantCountryCode: "US",
          testEnv: true,
        },
        style: "alwaysDark",
      });

      if (initError) {
        console.error("Payment sheet init error:", initError);
        setDonationLoading(false);
        return;
      }

      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        if (presentError.code !== "Canceled") {
          console.error("Payment error:", presentError);
        }
      } else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setDonationSuccess(true);
      }
    } catch (err) {
      console.error("Donation error:", err);
    } finally {
      setDonationLoading(false);
    }
  }, [selectedAmount, initPaymentSheet, presentPaymentSheet]);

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
        <ThemedText style={styles.mantraTitle}>Shiva Meditation</ThemedText>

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

      <View style={[styles.mantraContainer, { paddingBottom: insets.bottom + Spacing.md }]}>
        <ThemedText style={styles.mantraEnglish}>{MANTRA_ENGLISH}</ThemedText>
      </View>

      <Pressable onPress={handleClose} style={styles.endButton}>
        <ThemedText style={styles.endButtonText}>End Session</ThemedText>
      </Pressable>

      <Modal
        visible={showCompleteModal}
        transparent
        animationType="fade"
        onRequestClose={handleDismissComplete}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn.duration(400)} style={styles.modalCard}>
            <LinearGradient
              colors={["rgba(255, 107, 53, 0.1)", "transparent"]}
              style={styles.modalGradient}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
            />

            <View style={styles.modalCheckCircle}>
              <Feather name="check" size={32} color={AppColors.saffron} />
            </View>

            <ThemedText style={styles.modalTitle}>Session Complete</ThemedText>
            <ThemedText style={styles.modalSubtitle}>
              You meditated for {Math.max(1, Math.ceil(elapsedTime / 60))} {Math.ceil(elapsedTime / 60) === 1 ? "minute" : "minutes"}. Namaste.
            </ThemedText>

            <View style={styles.modalDivider} />

            {donationSuccess ? (
              <View style={styles.donationSuccessContainer}>
                <View style={styles.modalCheckCircle}>
                  <Feather name="heart" size={28} color={AppColors.saffron} />
                </View>
                <ThemedText style={styles.donationSuccessText}>
                  Thank you for your generous donation
                </ThemedText>
              </View>
            ) : (
              <>
                <ThemedText style={styles.donateLabel}>Choose an amount</ThemedText>
                <View style={styles.amountRow}>
                  {DONATION_AMOUNTS.map((amt) => (
                    <Pressable
                      key={amt}
                      onPress={() => setSelectedAmount(amt)}
                      style={[
                        styles.amountChip,
                        selectedAmount === amt ? styles.amountChipSelected : null,
                      ]}
                    >
                      <ThemedText
                        style={[
                          styles.amountChipText,
                          selectedAmount === amt ? styles.amountChipTextSelected : null,
                        ]}
                      >
                        ${amt}
                      </ThemedText>
                    </Pressable>
                  ))}
                </View>

                <Pressable
                  onPress={handleDonate}
                  disabled={donationLoading}
                  style={[styles.donateButton, donationLoading ? { opacity: 0.6 } : null]}
                >
                  <LinearGradient
                    colors={["rgba(255, 107, 53, 0.15)", "rgba(255, 107, 53, 0.05)"]}
                    style={styles.donateGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Feather name="heart" size={18} color={AppColors.saffron} />
                    <ThemedText style={styles.donateText}>
                      {donationLoading ? "Processing..." : `Donate $${selectedAmount}`}
                    </ThemedText>
                  </LinearGradient>
                </Pressable>
                <ThemedText style={styles.donateHint}>
                  Your generosity helps keep this app free for all seekers
                </ThemedText>
              </>
            )}

            <Pressable onPress={handleDismissComplete} style={styles.modalCloseButton}>
              <LinearGradient
                colors={[AppColors.saffron, "#E55A2B"]}
                style={styles.modalCloseGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <ThemedText style={styles.modalCloseText}>Continue</ThemedText>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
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
  mantraContainer: {
    position: "absolute",
    bottom: 80,
    left: 0,
    right: 0,
    paddingHorizontal: Spacing["2xl"],
    alignItems: "center",
  },
  mantraEnglish: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.5)",
    textAlign: "center",
    lineHeight: 20,
    fontStyle: "italic",
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
  },
  modalCard: {
    width: "100%",
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing["2xl"],
    alignItems: "center",
    borderWidth: 1,
    borderColor: AppColors.border,
    overflow: "hidden",
  },
  modalGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 100,
  },
  modalCheckCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255, 107, 53, 0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  modalSubtitle: {
    fontSize: 15,
    color: AppColors.textSecondary,
    textAlign: "center",
    lineHeight: 22,
  },
  modalDivider: {
    width: "80%",
    height: 1,
    backgroundColor: AppColors.border,
    marginVertical: Spacing.xl,
  },
  donateButton: {
    width: "100%",
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  donateGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    gap: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "rgba(255, 107, 53, 0.25)",
  },
  donateText: {
    fontSize: 16,
    fontWeight: "600",
    color: AppColors.saffron,
  },
  donateHint: {
    fontSize: 12,
    color: AppColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  modalCloseButton: {
    width: "100%",
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  modalCloseGradient: {
    paddingVertical: Spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.full,
  },
  modalCloseText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  donateLabel: {
    fontSize: 14,
    color: AppColors.textSecondary,
    marginBottom: Spacing.md,
    textAlign: "center",
  },
  amountRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  amountChip: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: "transparent",
  },
  amountChipSelected: {
    borderColor: AppColors.saffron,
    backgroundColor: "rgba(255, 107, 53, 0.15)",
  },
  amountChipText: {
    fontSize: 15,
    fontWeight: "600",
    color: AppColors.textSecondary,
  },
  amountChipTextSelected: {
    color: AppColors.saffron,
  },
  donationSuccessContainer: {
    alignItems: "center",
    paddingVertical: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  donationSuccessText: {
    fontSize: 16,
    color: AppColors.saffron,
    textAlign: "center",
    fontWeight: "600",
    marginTop: Spacing.md,
  },
});
