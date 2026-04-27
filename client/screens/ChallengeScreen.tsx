import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { usePremium } from "@/lib/premium";
import { getChallengeProgress, saveChallengeProgress, ChallengeProgress } from "@/lib/storage";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SW } = Dimensions.get("window");
const DAY_SIZE = (SW - Spacing.lg * 2 - Spacing.sm * 3) / 4;

const CHALLENGE_DAYS = [
  { day: 1, title: "Intention", duration: 5, desc: "Set your sacred intention for this journey." },
  { day: 2, title: "Breath", duration: 7, desc: "Follow each breath as an offering to Shiva." },
  { day: 3, title: "Stillness", duration: 7, desc: "Find the silence beneath all sound." },
  { day: 4, title: "Mantra", duration: 10, desc: "Repeat Om Namah Shivaya 108 times." },
  { day: 5, title: "Body Scan", duration: 10, desc: "Bring awareness through each part of the body." },
  { day: 6, title: "Gratitude", duration: 8, desc: "Offer gratitude for life's sacred gifts." },
  { day: 7, title: "Rest Day", duration: 5, desc: "Gentle reflection. Honor your 7-day mark." },
  { day: 8, title: "Third Eye", duration: 12, desc: "Focus your awareness at the Ajna chakra." },
  { day: 9, title: "Surrender", duration: 12, desc: "Release what no longer serves you." },
  { day: 10, title: "Compassion", duration: 10, desc: "Expand loving awareness to all beings." },
  { day: 11, title: "Sound Bath", duration: 15, desc: "Meditate with the sacred sound of Om." },
  { day: 12, title: "Witness", duration: 12, desc: "Observe thoughts without attachment." },
  { day: 13, title: "Heart", duration: 12, desc: "Open the Anahata — the heart center." },
  { day: 14, title: "Halfway", duration: 15, desc: "Celebrate 14 days of dedication." },
  { day: 15, title: "Space", duration: 15, desc: "Rest in the infinite space of awareness." },
  { day: 16, title: "Ancestors", duration: 12, desc: "Honor those who walked before you." },
  { day: 17, title: "Elements", duration: 15, desc: "Feel earth, water, fire, air, and ether." },
  { day: 18, title: "Non-doer", duration: 15, desc: "Act without attachment to outcome." },
  { day: 19, title: "Root", duration: 12, desc: "Ground yourself in the Muladhara chakra." },
  { day: 20, title: "Vision", duration: 15, desc: "Visualize your highest spiritual self." },
  { day: 21, title: "Three Weeks", duration: 20, desc: "Reflect on 21 days of transformation." },
  { day: 22, title: "Impermanence", duration: 15, desc: "Meditate on the nature of change." },
  { day: 23, title: "Service", duration: 15, desc: "Dedicate your practice to all beings." },
  { day: 24, title: "Inner Fire", duration: 20, desc: "Awaken the Kundalini at the base." },
  { day: 25, title: "Devotion", duration: 20, desc: "Pour your heart into bhakti practice." },
  { day: 26, title: "Silence", duration: 20, desc: "Sit in complete inner and outer silence." },
  { day: 27, title: "Integration", duration: 20, desc: "Weave this practice into your life." },
  { day: 28, title: "Completion", duration: 25, desc: "Celebrate your 28-day transformation." },
];

export default function ChallengeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium } = usePremium();

  const [progress, setProgress] = useState<ChallengeProgress>({ completedDays: [], startDate: null });
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  useEffect(() => {
    getChallengeProgress().then(setProgress);
  }, []);

  const handleDayPress = useCallback(async (day: number) => {
    if (!isPremium) {
      navigation.navigate("Premium");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedDay(prev => prev === day ? null : day);
  }, [isPremium, navigation]);

  const toggleComplete = useCallback(async (day: number) => {
    if (!isPremium) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const already = progress.completedDays.includes(day);
    const newCompleted = already
      ? progress.completedDays.filter(d => d !== day)
      : [...progress.completedDays, day];
    const newProgress: ChallengeProgress = {
      completedDays: newCompleted,
      startDate: progress.startDate || new Date().toISOString(),
    };
    await saveChallengeProgress(newProgress);
    setProgress(newProgress);
  }, [isPremium, progress]);

  const completedCount = progress.completedDays.length;
  const pct = Math.round((completedCount / 28) * 100);
  const selectedData = selectedDay ? CHALLENGE_DAYS[selectedDay - 1] : null;

  const isComplete = completedCount >= 28;

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: headerHeight + Spacing.xl, paddingBottom: tabBarHeight + Spacing["3xl"] },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Completion Badge — shown when all 28 days done */}
      {isComplete ? (
        <Animated.View entering={FadeInDown.duration(600)} style={styles.completionBadgeWrapper}>
          <LinearGradient
            colors={["#7C3A00", "#C46A00", "#D4A843", "#C46A00", "#7C3A00"]}
            style={styles.completionBadge}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.completionIconRow}>
              <Feather name="award" size={38} color="#FFF8E7" />
            </View>
            <ThemedText style={styles.completionTitle}>28-Day Champion</ThemedText>
            <ThemedText style={styles.completionSub}>
              You have completed the sacred 28-day journey.{"\n"}May your practice shine ever brighter.
            </ThemedText>
            <View style={styles.completionStarRow}>
              {[0, 1, 2, 3, 4].map(i => (
                <Feather key={i} name="star" size={14} color="#FFD580" />
              ))}
            </View>
          </LinearGradient>
        </Animated.View>
      ) : null}

      {/* Hero card */}
      <Animated.View entering={FadeInDown.duration(500)}>
        <LinearGradient
          colors={["#1a0a2e", "#2d1458", "#1a0a2e"]}
          style={styles.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <ThemedText style={styles.heroTitle}>28 Day Challenge</ThemedText>
          <ThemedText style={styles.heroSub}>
            A sacred journey of daily meditation
          </ThemedText>

          <View style={styles.progressRow}>
            <ThemedText style={styles.progressLabel}>{completedCount}/28 days complete</ThemedText>
            <ThemedText style={styles.progressPct}>{pct}%</ThemedText>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` as any }]} />
          </View>

          {!isPremium ? (
            <Pressable onPress={() => navigation.navigate("Premium")} style={styles.lockBanner}>
              <Feather name="lock" size={14} color="#FFD580" />
              <ThemedText style={styles.lockText}>Premium — Tap to unlock</ThemedText>
            </Pressable>
          ) : null}
        </LinearGradient>
      </Animated.View>

      {/* Day detail card */}
      {selectedData ? (
        <Animated.View entering={FadeInDown.duration(300)} style={styles.detailCard}>
          <View style={styles.detailHeader}>
            <View style={styles.detailDayBadge}>
              <ThemedText style={styles.detailDayNum}>Day {selectedData.day}</ThemedText>
            </View>
            <ThemedText style={styles.detailTitle}>{selectedData.title}</ThemedText>
          </View>
          <ThemedText style={styles.detailDesc}>{selectedData.desc}</ThemedText>
          <View style={styles.detailMeta}>
            <Feather name="clock" size={14} color={AppColors.gold} />
            <ThemedText style={styles.detailDuration}>{selectedData.duration} minutes</ThemedText>
          </View>
          <Pressable
            onPress={() => toggleComplete(selectedData.day)}
            style={[
              styles.completeBtn,
              progress.completedDays.includes(selectedData.day) ? styles.completeBtnDone : null,
            ]}
          >
            <Feather
              name={progress.completedDays.includes(selectedData.day) ? "check-circle" : "circle"}
              size={16}
              color={progress.completedDays.includes(selectedData.day) ? "#22c55e" : AppColors.gold}
            />
            <ThemedText style={[
              styles.completeBtnText,
              progress.completedDays.includes(selectedData.day) ? styles.completeBtnTextDone : null,
            ]}>
              {progress.completedDays.includes(selectedData.day) ? "Completed" : "Mark Complete"}
            </ThemedText>
          </Pressable>
        </Animated.View>
      ) : null}

      {/* Grid */}
      <Animated.View entering={FadeInDown.duration(500).delay(150)} style={styles.grid}>
        {CHALLENGE_DAYS.map((d, i) => {
          const done = progress.completedDays.includes(d.day);
          const isSelected = selectedDay === d.day;
          return (
            <Pressable
              key={d.day}
              testID={`challenge-day-${d.day}`}
              onPress={() => handleDayPress(d.day)}
              style={[
                styles.dayCell,
                done ? styles.dayCellDone : null,
                isSelected ? styles.dayCellSelected : null,
                !isPremium ? styles.dayCellLocked : null,
              ]}
            >
              {done ? (
                <Feather name="check" size={18} color="#22c55e" />
              ) : (
                <ThemedText style={[styles.dayNum, done ? styles.dayNumDone : null]}>
                  {d.day}
                </ThemedText>
              )}
              <ThemedText style={styles.dayTitle} numberOfLines={1}>{d.title}</ThemedText>
              {!isPremium && i > 0 ? (
                <Feather name="lock" size={10} color="rgba(255,213,128,0.5)" style={styles.dayLock} />
              ) : null}
            </Pressable>
          );
        })}
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: Spacing.lg },
  completionBadgeWrapper: {
    marginBottom: Spacing.lg,
  },
  completionBadge: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: "center",
    shadowColor: "#D4A843",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.55,
    shadowRadius: 18,
    elevation: 10,
  },
  completionIconRow: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "rgba(255,248,231,0.15)",
    borderWidth: 2,
    borderColor: "rgba(255,248,231,0.4)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  completionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFF8E7",
    letterSpacing: 0.5,
    textAlign: "center",
    marginBottom: 6,
  },
  completionSub: {
    fontSize: 13,
    color: "rgba(255,248,231,0.85)",
    textAlign: "center",
    lineHeight: 19,
    marginBottom: Spacing.md,
  },
  completionStarRow: {
    flexDirection: "row",
    gap: 6,
  },
  heroCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  heroTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFD580",
    marginBottom: 4,
  },
  heroSub: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
    marginBottom: Spacing.lg,
  },
  progressRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
  },
  progressPct: {
    fontSize: 13,
    fontWeight: "700",
    color: "#FFD580",
  },
  progressTrack: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
    marginBottom: Spacing.md,
  },
  progressFill: {
    height: 6,
    backgroundColor: "#FFD580",
    borderRadius: 3,
  },
  lockBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
    backgroundColor: "rgba(255,213,128,0.12)",
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  lockText: {
    fontSize: 12,
    color: "#FFD580",
    fontWeight: "600",
  },
  detailCard: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  detailDayBadge: {
    backgroundColor: "rgba(212,168,67,0.15)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  detailDayNum: {
    fontSize: 12,
    fontWeight: "700",
    color: AppColors.gold,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: AppColors.textPrimary,
  },
  detailDesc: {
    fontSize: 14,
    color: AppColors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.sm,
  },
  detailMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: Spacing.md,
  },
  detailDuration: {
    fontSize: 13,
    color: AppColors.gold,
    fontWeight: "600",
  },
  completeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: AppColors.gold,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignSelf: "flex-start",
  },
  completeBtnDone: {
    borderColor: "#22c55e",
    backgroundColor: "rgba(34,197,94,0.08)",
  },
  completeBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: AppColors.gold,
  },
  completeBtnTextDone: {
    color: "#22c55e",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  dayCell: {
    width: DAY_SIZE,
    height: DAY_SIZE + 8,
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: AppColors.border,
    justifyContent: "center",
    alignItems: "center",
    gap: 3,
  },
  dayCellDone: {
    backgroundColor: "rgba(34,197,94,0.10)",
    borderColor: "rgba(34,197,94,0.4)",
  },
  dayCellSelected: {
    borderColor: AppColors.gold,
    backgroundColor: "rgba(212,168,67,0.10)",
  },
  dayCellLocked: {
    opacity: 0.6,
  },
  dayNum: {
    fontSize: 16,
    fontWeight: "700",
    color: AppColors.textPrimary,
  },
  dayNumDone: {
    color: "#22c55e",
  },
  dayTitle: {
    fontSize: 9,
    color: AppColors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 2,
  },
  dayLock: {
    position: "absolute",
    top: 4,
    right: 4,
  },
});
