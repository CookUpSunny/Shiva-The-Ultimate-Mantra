import React, { useState, useCallback } from "react";
import { View, StyleSheet, Image, ScrollView, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  FadeInUp,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { getUserProgress, getLevelInfo, LEVELS, UserProgress } from "@/lib/storage";

const BADGE_IMAGES = {
  seeker: require("../assets/badge-seeker.png"),
  devotee: require("../assets/badge-devotee.png"),
  sage: require("../assets/badge-sage.png"),
};

export default function ProgressScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();

  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadProgress = useCallback(async () => {
    const data = await getUserProgress();
    setProgress(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProgress();
    setRefreshing(false);
  }, [loadProgress]);

  const levelInfo = progress ? getLevelInfo(progress.totalSessions) : null;

  const formatMinutes = (mins: number) => {
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    const remaining = mins % 60;
    return remaining > 0 ? `${hours}h ${remaining}m` : `${hours}h`;
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.background, AppColors.backgroundDark, "#F0D89A"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing["3xl"],
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={AppColors.saffron}
          />
        }
      >
        {progress && levelInfo ? (
          <>
            <Animated.View entering={FadeInDown.delay(100).duration(500)} style={styles.levelSection}>
              <View style={styles.levelBadgeContainer}>
                <Image
                  source={BADGE_IMAGES[levelInfo.currentLevel.badge as keyof typeof BADGE_IMAGES]}
                  style={styles.levelBadge}
                  resizeMode="contain"
                />
              </View>
              <ThemedText style={styles.levelName}>{levelInfo.currentLevel.name}</ThemedText>
              <ThemedText style={styles.levelLabel}>Level {levelInfo.currentLevel.level}</ThemedText>
              
              {levelInfo.nextLevel ? (
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBarBackground}>
                    <LinearGradient
                      colors={[AppColors.gold, AppColors.saffron]}
                      style={[styles.progressBarFill, { width: `${levelInfo.progress * 100}%` }]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    />
                  </View>
                  <ThemedText style={styles.progressText}>
                    {levelInfo.sessionsToNextLevel} sessions to {levelInfo.nextLevel.name}
                  </ThemedText>
                </View>
              ) : (
                <ThemedText style={styles.enlightenedText}>
                  You have reached the highest level
                </ThemedText>
              )}
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(200).duration(500)} style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={styles.statCardInner}>
                  <View style={[styles.statIconContainer, { backgroundColor: "rgba(232, 117, 26, 0.12)" }]}>
                    <Feather name="zap" size={22} color={AppColors.saffron} />
                  </View>
                  <ThemedText style={styles.statValue}>{progress.currentStreak}</ThemedText>
                  <ThemedText style={styles.statLabel}>Day Streak</ThemedText>
                </View>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statCardInner}>
                  <View style={[styles.statIconContainer, { backgroundColor: "rgba(76, 175, 80, 0.12)" }]}>
                    <Feather name="check-circle" size={22} color={AppColors.success} />
                  </View>
                  <ThemedText style={styles.statValue}>{progress.totalSessions}</ThemedText>
                  <ThemedText style={styles.statLabel}>Sessions</ThemedText>
                </View>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statCardInner}>
                  <View style={[styles.statIconContainer, { backgroundColor: "rgba(212, 168, 67, 0.12)" }]}>
                    <Feather name="clock" size={22} color={AppColors.gold} />
                  </View>
                  <ThemedText style={styles.statValue}>
                    {formatMinutes(progress.totalMinutes)}
                  </ThemedText>
                  <ThemedText style={styles.statLabel}>Total Time</ThemedText>
                </View>
              </View>

              <View style={styles.statCard}>
                <View style={styles.statCardInner}>
                  <View style={[styles.statIconContainer, { backgroundColor: "rgba(212, 168, 67, 0.12)" }]}>
                    <Feather name="award" size={22} color={AppColors.gold} />
                  </View>
                  <ThemedText style={styles.statValue}>{progress.longestStreak}</ThemedText>
                  <ThemedText style={styles.statLabel}>Best Streak</ThemedText>
                </View>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(300).duration(500)} style={styles.badgesSection}>
              <ThemedText style={styles.sectionTitle}>Achievements</ThemedText>
              <View style={styles.badgesGrid}>
                {LEVELS.slice(0, 3).map((level, index) => {
                  const isUnlocked = progress.totalSessions >= level.minSessions;
                  return (
                    <View 
                      key={level.level} 
                      style={[styles.badgeItem, !isUnlocked ? styles.badgeLocked : null]}
                    >
                      <Image
                        source={BADGE_IMAGES[level.badge as keyof typeof BADGE_IMAGES]}
                        style={[styles.badgeImage, !isUnlocked ? styles.badgeImageLocked : null]}
                        resizeMode="contain"
                      />
                      <ThemedText style={[styles.badgeName, !isUnlocked ? styles.badgeNameLocked : null]}>
                        {level.name}
                      </ThemedText>
                      <ThemedText style={styles.badgeRequirement}>
                        {isUnlocked ? "Unlocked" : `${level.minSessions} sessions`}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>
            </Animated.View>

            {progress.lastMeditationDate ? (
              <Animated.View entering={FadeInUp.delay(400).duration(500)} style={styles.lastSessionCard}>
                <View style={styles.lastSessionContent}>
                  <View style={[styles.statIconContainer, { backgroundColor: "rgba(232, 117, 26, 0.12)" }]}>
                    <Feather name="calendar" size={20} color={AppColors.saffron} />
                  </View>
                  <View style={styles.lastSessionText}>
                    <ThemedText style={styles.lastSessionLabel}>Last meditation</ThemedText>
                    <ThemedText style={styles.lastSessionDate}>
                      {new Date(progress.lastMeditationDate).toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "short",
                        day: "numeric",
                      })}
                    </ThemedText>
                  </View>
                </View>
              </Animated.View>
            ) : null}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Image
              source={require("../assets/empty-wisdom.png")}
              style={styles.emptyImage}
              resizeMode="contain"
            />
            <ThemedText style={styles.emptyTitle}>Begin Your Journey</ThemedText>
            <ThemedText style={styles.emptyText}>
              Complete your first meditation to start tracking your progress
            </ThemedText>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  levelSection: {
    alignItems: "center",
    marginBottom: Spacing["3xl"],
  },
  levelBadgeContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(212, 168, 67, 0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.lg,
    ...Shadows.goldGlow,
  },
  levelBadge: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  levelName: {
    fontSize: 28,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  levelLabel: {
    fontSize: 14,
    color: AppColors.saffron,
    textTransform: "uppercase",
    letterSpacing: 2,
    marginBottom: Spacing.lg,
  },
  progressBarContainer: {
    width: "100%",
    alignItems: "center",
  },
  progressBarBackground: {
    width: "80%",
    height: 8,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    borderRadius: 4,
    overflow: "hidden",
    marginBottom: Spacing.sm,
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    color: AppColors.textSecondary,
  },
  enlightenedText: {
    fontSize: 14,
    color: AppColors.gold,
    fontStyle: "italic",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: Spacing["3xl"],
    gap: Spacing.md,
  },
  statCard: {
    width: "47%",
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    backgroundColor: AppColors.surface,
    ...Shadows.card,
  },
  statCardInner: {
    padding: Spacing.lg,
    alignItems: "center",
    borderRadius: BorderRadius.lg,
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  statValue: {
    fontSize: 30,
    fontWeight: "700",
    color: AppColors.textPrimary,
  },
  statLabel: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginTop: Spacing.xs,
  },
  badgesSection: {
    marginBottom: Spacing["3xl"],
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: AppColors.textPrimary,
    marginBottom: Spacing.lg,
  },
  badgesGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  badgeItem: {
    alignItems: "center",
    width: "30%",
    padding: Spacing.md,
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    ...Shadows.subtle,
  },
  badgeLocked: {
    opacity: 0.5,
  },
  badgeImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: Spacing.sm,
  },
  badgeImageLocked: {
    opacity: 0.4,
  },
  badgeName: {
    fontSize: 12,
    fontWeight: "600",
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  badgeNameLocked: {
    color: AppColors.textSecondary,
  },
  badgeRequirement: {
    fontSize: 10,
    color: AppColors.textSecondary,
    marginTop: 2,
  },
  lastSessionCard: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.subtle,
  },
  lastSessionContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  lastSessionText: {
    marginLeft: Spacing.md,
  },
  lastSessionLabel: {
    fontSize: 12,
    color: AppColors.textSecondary,
  },
  lastSessionDate: {
    fontSize: 16,
    fontWeight: "600",
    color: AppColors.textPrimary,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: Spacing["5xl"],
  },
  emptyImage: {
    width: 150,
    height: 150,
    borderRadius: 75,
    marginBottom: Spacing["2xl"],
    opacity: 0.8,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: AppColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 15,
    color: AppColors.textSecondary,
    textAlign: "center",
    paddingHorizontal: Spacing["2xl"],
  },
});
