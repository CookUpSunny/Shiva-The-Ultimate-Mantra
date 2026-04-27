import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, StyleSheet, Pressable, AppState, Platform, Modal, ScrollView, Alert, Image, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import { Audio } from "expo-av";
import { useStripePayment } from "@/lib/stripe-provider";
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
import { recordMeditationSession, addMeditationToHistory, getSettings } from "@/lib/storage";
import { usePremium } from "@/lib/premium";
import { apiRequest } from "@/lib/query-client";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const SHIVA_IMAGES = [
  require("../assets/shiva-bg-01.png"),
  require("../assets/shiva-bg-02.png"),
  require("../assets/shiva-bg-03.png"),
  require("../assets/shiva-bg-04.png"),
  require("../assets/shiva-bg-05.png"),
  require("../assets/shiva-bg-06.png"),
  require("../assets/shiva-bg-07.png"),
  require("../assets/shiva-bg-08.png"),
  require("../assets/shiva-bg-09.png"),
  require("../assets/shiva-bg-10.png"),
  require("../assets/shiva-bg-11.png"),
  require("../assets/shiva-bg-12.png"),
  require("../assets/shiva-bg-13.png"),
  require("../assets/shiva-bg-14.png"),
  require("../assets/shiva-bg-15.png"),
];

const DONATION_AMOUNTS = [1, 3, 5, 10];

const MANTRA_HINDI = "\u0913\u092E \u0928\u092E\u0903 \u0936\u093F\u0935\u093E\u092F\n\u0936\u093F\u0935 \u0915\u094B \u092A\u094D\u0930\u0923\u093E\u092E, \u091C\u094B \u0938\u092C\u0938\u0947 \u0936\u0941\u092D \u0939\u0948\u0902,\n\u0938\u092D\u0940 \u092A\u093E\u092A\u094B\u0902 \u0914\u0930 \u0926\u0941\u0916\u094B\u0902 \u0915\u093E \u0928\u093E\u0936 \u0915\u0930\u0928\u0947 \u0935\u093E\u0932\u0947\u0964";

const MANTRA_ENGLISH = "Om Namah Shivaya\nI bow to Lord Shiva, the auspicious one,\nthe source of all that is good,\nthe destroyer of all sins and suffering.";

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
  const [lyricsLanguage, setLyricsLanguage] = useState<"hindi" | "english">("hindi");
  const [sacredMode, setSacredMode] = useState(false);
  const [bgImageIndex, setBgImageIndex] = useState(() => Math.floor(Math.random() * SHIVA_IMAGES.length));
  const bgImage = SHIVA_IMAGES[bgImageIndex];

  const { isPremium } = usePremium();
  const { initPaymentSheet, presentPaymentSheet } = useStripePayment();

  const auraRotation = useSharedValue(0);
  const auraOpacity = useSharedValue(0);
  const contentOpacity = useSharedValue(1);
  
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

    async function loadSacredMode() {
      try {
        const settings = await getSettings();
        if (settings.sacredMode && isPremium) {
          setSacredMode(true);
        }
      } catch {}
    }
    loadSacredMode();
  }, [isPremium]);

  useEffect(() => {
    if (sacredMode) {
      auraOpacity.value = withTiming(1, { duration: 1500 });
      auraRotation.value = withRepeat(
        withTiming(360, { duration: 16000, easing: Easing.linear }),
        -1,
        false
      );
    } else {
      auraOpacity.value = withTiming(0, { duration: 500 });
    }
  }, [sacredMode]);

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

  useEffect(() => {
    let fadeTimer: ReturnType<typeof setTimeout> | null = null;
    if (isPlaying) {
      contentOpacity.value = withTiming(1, { duration: 400 });
      fadeTimer = setTimeout(() => {
        contentOpacity.value = withTiming(0, { duration: 1500 });
      }, 15000);
    } else {
      contentOpacity.value = withTiming(1, { duration: 600 });
    }
    return () => {
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [isPlaying]);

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

  const handleWriteReflection = useCallback(() => {
    const sessionMinutes = Math.max(1, Math.ceil(elapsedTime / 60));
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setShowCompleteModal(false);
    (navigation as any).navigate("Main", {
      screen: "WisdomTab",
      params: { screen: "Journal", params: { sessionLength: sessionMinutes } },
    });
  }, [elapsedTime, navigation]);

  const handleChangeImage = useCallback(() => {
    if (!isPremium) {
      navigation.navigate("Premium");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setBgImageIndex(prev => (prev + 1) % SHIVA_IMAGES.length);
  }, [isPremium, navigation]);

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

  const toggleLyricsLanguage = useCallback(() => {
    Haptics.selectionAsync();
    setLyricsLanguage(prev => prev === "hindi" ? "english" : "hindi");
  }, []);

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

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  const auraAnimatedStyle = useAnimatedStyle(() => ({
    opacity: auraOpacity.value * 0.75,
    transform: [{ rotate: `${auraRotation.value}deg` }],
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
    <View style={styles.container}>
      <View style={styles.bgImageWrapper}>
        <Image
          source={bgImage}
          style={styles.bgImage}
          resizeMode="cover"
        />
        <LinearGradient
          colors={sacredMode
            ? ["rgba(80, 0, 0, 0.55)", "rgba(40,0,0,0.1)", "rgba(180, 80, 0, 0.25)", "rgba(80, 0, 0, 0.65)"]
            : ["rgba(0, 0, 0, 0.3)", "rgba(0, 0, 0, 0.05)", "rgba(212, 168, 67, 0.075)", "rgba(212, 168, 67, 0.13)"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
        {sacredMode ? (
          <LinearGradient
            colors={["rgba(120,0,0,0.55)", "transparent", "transparent", "rgba(120,0,0,0.55)"]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
          />
        ) : null}
      </View>

      {sacredMode ? (
        <Animated.View style={[styles.sacredAuraOverlay, auraAnimatedStyle]}>
          <LinearGradient
            colors={[
              "rgba(196, 30, 58, 0.45)",
              "transparent",
              "rgba(232, 117, 26, 0.35)",
              "rgba(212, 168, 67, 0.3)",
              "transparent",
            ]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          />
        </Animated.View>
      ) : null}

      <View style={[styles.topBar, { paddingTop: insets.top + Spacing["2xl"] }]}>
        <Pressable
          onPress={handleClose}
          style={styles.closeButton}
          testID="button-close-meditation"
        >
          <Feather name="x" size={22} color="#FFFFFF" />
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={handleChangeImage}
          style={styles.changeImageButton}
          testID="button-change-bg-image"
        >
          {isPremium ? (
            <Feather name="image" size={18} color="#FFFFFF" />
          ) : (
            <Feather name="lock" size={16} color="rgba(255,213,128,0.8)" />
          )}
        </Pressable>
      </View>

      <View style={styles.timerContainer}>
        {duration ? (
          <>
            {sacredMode ? null : <ThemedText style={styles.timerLabel}>Time Remaining</ThemedText>}
            <ThemedText style={[styles.timerText, sacredMode ? styles.sacredTimerText : null]}>
              {formatTime(timeRemaining)}
            </ThemedText>
          </>
        ) : (
          <>
            {sacredMode ? null : <ThemedText style={styles.timerLabel}>Elapsed Time</ThemedText>}
            <ThemedText style={[styles.timerText, sacredMode ? styles.sacredTimerText : null]}>
              {formatTime(elapsedTime)}
            </ThemedText>
          </>
        )}
        {sacredMode ? (
          <ThemedText style={styles.sanctuaryLabel}>SANCTUARY</ThemedText>
        ) : null}
      </View>

      {sacredMode ? null : (
        <Animated.View style={[styles.content, contentAnimatedStyle]}>
          <ThemedText style={styles.mantraTitle}>Shiva Meditation</ThemedText>

          <ThemedText style={styles.instructionText}>
            {isPlaying ? "Breathe deeply and focus on the mantra" : "Tap to resume your meditation"}
          </ThemedText>
        </Animated.View>
      )}

      {sacredMode ? (
        <View style={styles.sacredCenterControl}>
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
              testID="button-play-pause"
            >
              <LinearGradient
                colors={[AppColors.saffron, "#D46A15"]}
                style={styles.playButtonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Feather
                  name={isPlaying ? "pause" : "play"}
                  size={isPlaying ? 28 : 36}
                  color="#FFFFFF"
                  style={isPlaying ? undefined : styles.playIconOffset}
                />
              </LinearGradient>
            </AnimatedPressable>
          </View>
        </View>
      ) : (
        <View style={[styles.bottomPanel, { paddingBottom: insets.bottom + Spacing.md }]}>
          <View style={styles.playButtonFloating}>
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
                testID="button-play-pause"
              >
                <LinearGradient
                  colors={[AppColors.saffron, "#D46A15"]}
                  style={styles.playButtonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Feather
                    name={isPlaying ? "pause" : "play"}
                    size={isPlaying ? 28 : 36}
                    color="#FFFFFF"
                    style={isPlaying ? undefined : styles.playIconOffset}
                  />
                </LinearGradient>
              </AnimatedPressable>
            </View>
          </View>

          <BlurView intensity={40} tint="light" style={styles.lyricsGlassCard}>
            <View style={styles.lyricsGlassInner}>
              <View style={styles.lyricsToggleRow}>
                <Pressable
                  onPress={() => { Haptics.selectionAsync(); setLyricsLanguage("hindi"); }}
                  style={[styles.lyricsTab, lyricsLanguage === "hindi" ? styles.lyricsTabActive : null]}
                  testID="button-hindi-lyrics"
                >
                  <ThemedText style={[styles.lyricsTabText, lyricsLanguage === "hindi" ? styles.lyricsTabTextActive : null]}>
                    Hindi Lyrics
                  </ThemedText>
                </Pressable>
                <Pressable
                  onPress={() => { Haptics.selectionAsync(); setLyricsLanguage("english"); }}
                  style={[styles.lyricsTab, lyricsLanguage === "english" ? styles.lyricsTabActive : null]}
                  testID="button-english-lyrics"
                >
                  <ThemedText style={[styles.lyricsTabText, lyricsLanguage === "english" ? styles.lyricsTabTextActive : null]}>
                    English Lyrics
                  </ThemedText>
                </Pressable>
              </View>

              <ThemedText style={styles.lyricsText}>
                {lyricsLanguage === "hindi" ? MANTRA_HINDI : MANTRA_ENGLISH}
              </ThemedText>
            </View>
          </BlurView>

          <Pressable onPress={handleClose} style={styles.endButton} testID="button-end-session">
            <BlurView intensity={30} tint="light" style={styles.endButtonBlur}>
              <ThemedText style={styles.endButtonText}>End Session</ThemedText>
            </BlurView>
          </Pressable>
        </View>
      )}

      <Modal
        visible={showCompleteModal}
        transparent
        animationType="fade"
        onRequestClose={handleDismissComplete}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn.duration(400)} style={styles.modalCard}>
            <LinearGradient
              colors={["rgba(212, 168, 67, 0.15)", "transparent"]}
              style={styles.modalGradient}
              start={{ x: 0.5, y: 0 }}
              end={{ x: 0.5, y: 1 }}
            />

            <Pressable
              onPress={handleDismissComplete}
              style={styles.modalExitButton}
              testID="button-modal-exit"
            >
              <Feather name="x" size={20} color={AppColors.textSecondary} />
            </Pressable>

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
                  Thank you for your generous offering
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
                      testID={`button-donate-${amt}`}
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
                  testID="button-donate"
                >
                  <LinearGradient
                    colors={["rgba(232, 117, 26, 0.12)", "rgba(232, 117, 26, 0.05)"]}
                    style={styles.donateGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  >
                    <Feather name="heart" size={18} color={AppColors.saffron} />
                    <ThemedText style={styles.donateText}>
                      {donationLoading ? "Processing..." : `Offering $${selectedAmount}`}
                    </ThemedText>
                  </LinearGradient>
                </Pressable>
                <ThemedText style={styles.donateHint}>
                  Your offering helps keep this app free for all seekers
                </ThemedText>
              </>
            )}

            <Pressable onPress={handleDismissComplete} style={styles.modalCloseButton} testID="button-continue">
              <LinearGradient
                colors={[AppColors.saffron, "#D46A15"]}
                style={styles.modalCloseGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <ThemedText style={styles.modalCloseText}>Continue</ThemedText>
              </LinearGradient>
            </Pressable>

            {isPremium ? (
              <Pressable
                onPress={handleWriteReflection}
                style={styles.writeReflectionButton}
                testID="button-write-reflection"
              >
                <Feather name="edit-3" size={15} color={AppColors.gold} />
                <ThemedText style={styles.writeReflectionText}>Write Reflection in Journal</ThemedText>
              </Pressable>
            ) : null}

            <Pressable
              onPress={handleDismissComplete}
              style={styles.notTodayButton}
              testID="button-not-today"
            >
              <ThemedText style={styles.notTodayText}>Not today</ThemedText>
            </Pressable>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  bgImageWrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
  },
  bgImage: {
    width: "100%",
    height: "100%",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    zIndex: 10,
  },
  closeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.35)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 6,
  },
  changeImageButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.50)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.28)",
    justifyContent: "center",
    alignItems: "center",
  },
  timerContainer: {
    alignItems: "center",
    marginTop: Spacing.xl,
    zIndex: 10,
  },
  timerLabel: {
    fontSize: 10,
    color: "rgba(255, 255, 255, 0.65)",
    textTransform: "uppercase",
    letterSpacing: 2,
  },
  timerText: {
    fontSize: 24,
    fontWeight: "300",
    color: "#FFFFFF",
    letterSpacing: 3,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  mantraTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.xl,
    letterSpacing: 1,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  playButtonFloating: {
    position: "absolute",
    right: Spacing.md,
    top: -80,
    zIndex: 20,
  },
  playButtonContainer: {
    width: 120,
    height: 120,
    justifyContent: "center",
    alignItems: "center",
  },
  ring: {
    position: "absolute",
    borderRadius: 100,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  ring1: {
    width: 80,
    height: 80,
  },
  ring2: {
    width: 95,
    height: 95,
  },
  ring3: {
    width: 110,
    height: 110,
  },
  glowPulse: {
    position: "absolute",
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: AppColors.gold,
    opacity: 0.25,
  },
  playButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    ...Shadows.saffronGlow,
  },
  playButtonGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  playIconOffset: {
    marginLeft: 3,
  },
  instructionText: {
    fontSize: 15,
    color: "rgba(255, 255, 255, 0.8)",
    textAlign: "center",
    fontStyle: "italic",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  bottomPanel: {
    backgroundColor: "transparent",
    paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  lyricsGlassCard: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.45)",
    marginBottom: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  lyricsGlassInner: {
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  lyricsToggleRow: {
    flexDirection: "row",
    marginBottom: Spacing.md,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    padding: 3,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  lyricsTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: "center",
    borderRadius: 11,
  },
  lyricsTabActive: {
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    shadowColor: "rgba(0,0,0,0.1)",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  lyricsTabText: {
    fontSize: 14,
    fontWeight: "500",
    color: "rgba(255,255,255,0.75)",
  },
  lyricsTabTextActive: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  lyricsText: {
    fontSize: 16,
    color: "#FFFFFF",
    textAlign: "center",
    lineHeight: 26,
    marginBottom: Spacing.sm,
    fontWeight: "500",
    minHeight: 80,
    textShadowColor: "rgba(0,0,0,0.4)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  endButton: {
    alignSelf: "center",
    marginBottom: Spacing.xs,
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.4)",
  },
  endButtonBlur: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  endButtonText: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "500",
    textShadowColor: "rgba(0,0,0,0.3)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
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
    overflow: "hidden",
    position: "relative",
    ...Shadows.card,
  },
  modalExitButton: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.10)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.12)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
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
    backgroundColor: "rgba(232, 117, 26, 0.12)",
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
    borderColor: "rgba(232, 117, 26, 0.2)",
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
    borderWidth: 1.5,
    borderColor: AppColors.border,
    backgroundColor: "transparent",
  },
  amountChipSelected: {
    borderColor: AppColors.saffron,
    backgroundColor: "rgba(232, 117, 26, 0.08)",
  },
  amountChipText: {
    fontSize: 16,
    color: AppColors.textSecondary,
    fontWeight: "500",
  },
  amountChipTextSelected: {
    color: AppColors.saffron,
    fontWeight: "600",
  },
  donationSuccessContainer: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  donationSuccessText: {
    fontSize: 16,
    color: AppColors.textPrimary,
    fontWeight: "600",
    marginTop: Spacing.md,
    textAlign: "center",
  },
  sacredAuraOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
    pointerEvents: "none",
  },
  sacredCenterControl: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  sacredTimerText: {
    fontSize: 50,
    fontWeight: "100",
    letterSpacing: 8,
    color: "#FFFFFF",
    textShadowColor: "rgba(232, 117, 26, 0.85)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 28,
  },
  sanctuaryLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 6,
    color: "rgba(255, 213, 128, 0.65)",
    textTransform: "uppercase",
    marginTop: Spacing.sm,
    textShadowColor: "rgba(196, 30, 58, 0.5)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  writeReflectionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "rgba(212, 168, 67, 0.3)",
    backgroundColor: "rgba(212, 168, 67, 0.07)",
  },
  writeReflectionText: {
    fontSize: 14,
    fontWeight: "600",
    color: AppColors.gold,
  },
  notTodayButton: {
    marginTop: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  notTodayText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    textDecorationLine: "underline",
  },
});
