import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  Image,
  ScrollView,
  RefreshControl,
  Pressable,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import { VisionVideo } from "@/components/divine/VisionVideo";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Card } from "@/components/Card";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import {
  getUserProgress,
  getLevelInfo,
  LEVELS,
  UserProgress,
  getMeditationHistory,
  MeditationSession,
} from "@/lib/storage";
import { usePremium } from "@/lib/premium";
import { useTheme } from "@/lib/theme-context";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { ProgressStackParamList } from "@/navigation/ProgressStackNavigator";
import { GlassBackdrop } from "@/components/divine/Glass";

const BADGE_IMAGES = {
  seeker: require("../assets/badge-seeker.png"),
  devotee: require("../assets/badge-devotee.png"),
  sage: require("../assets/badge-sage.png"),
};

const PREMIUM_LEVELS = [
  { level: 5, name: "Sage+", minSessions: 200, badge: "sage" },
  { level: 6, name: "Mystic", minSessions: 500, badge: "sage" },
  { level: 7, name: "Ascended", minSessions: 1000, badge: "sage" },
];

const MILESTONES = [
  {
    id: "1hr",
    title: "First Hour",
    description: "Meditate for 1 hour total",
    target: 60,
    unit: "minutes",
    icon: "clock" as const,
  },
  {
    id: "7streak",
    title: "Week Warrior",
    description: "7-day meditation streak",
    target: 7,
    unit: "streak",
    icon: "zap" as const,
  },
  {
    id: "30sessions",
    title: "Devoted Practitioner",
    description: "Complete 30 sessions",
    target: 30,
    unit: "sessions",
    icon: "award" as const,
  },
  {
    id: "100sessions",
    title: "Sacred Master",
    description: "Complete 100 sessions",
    target: 100,
    unit: "sessions",
    icon: "star" as const,
  },
];

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getLast7Days(): string[] {
  const days: string[] = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split("T")[0]);
  }
  return days;
}

function getDayAbbreviation(dateStr: string): string {
  const d = new Date(dateStr);
  return DAY_LABELS[d.getDay()];
}

export default function ProgressScreen() {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { isPremium, purchaseMonthly, purchaseAnnual } = usePremium();
  const { colors } = useTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [progress, setProgress] = useState<UserProgress | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [history, setHistory] = useState<MeditationSession[]>([]);
  const [purchaseLoading, setPurchaseLoading] = useState<
    "monthly" | "annual" | null
  >(null);

  const loadProgress = useCallback(async () => {
    const data = await getUserProgress();
    setProgress(data);
    const hist = await getMeditationHistory();
    setHistory(hist);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, [loadProgress]),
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

  const last7Days = getLast7Days();
  const historyDates = new Set(history.map((s) => s.date.split("T")[0]));

  const getMilestoneProgress = (
    milestone: (typeof MILESTONES)[number],
  ): number => {
    if (!progress) return 0;
    switch (milestone.unit) {
      case "minutes":
        return Math.min(progress.totalMinutes / milestone.target, 1);
      case "streak":
        return Math.min(progress.longestStreak / milestone.target, 1);
      case "sessions":
        return Math.min(progress.totalSessions / milestone.target, 1);
      default:
        return 0;
    }
  };

  const getMilestoneCurrentValue = (
    milestone: (typeof MILESTONES)[number],
  ): number => {
    if (!progress) return 0;
    switch (milestone.unit) {
      case "minutes":
        return progress.totalMinutes;
      case "streak":
        return progress.longestStreak;
      case "sessions":
        return progress.totalSessions;
      default:
        return 0;
    }
  };

  const handleUpgrade = useCallback(
    async (tier: "monthly" | "annual") => {
      setPurchaseLoading(tier);
      try {
        const fn = tier === "monthly" ? purchaseMonthly : purchaseAnnual;
        await fn();
      } finally {
        setPurchaseLoading(null);
      }
    },
    [purchaseMonthly, purchaseAnnual],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={colors.backgroundGradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      <VisionVideo height={windowHeight * 0.62} fadeTo={colors.background} />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + windowHeight * 0.3,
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
            <Animated.View
              entering={FadeInDown.delay(100).duration(500)}
              style={styles.levelSection}
            >
              <View style={styles.levelBadgeContainer}>
                <Image
                  source={
                    BADGE_IMAGES[
                      levelInfo.currentLevel.badge as keyof typeof BADGE_IMAGES
                    ]
                  }
                  style={styles.levelBadge}
                  resizeMode="contain"
                />
              </View>
              <ThemedText
                style={[styles.levelName, { color: colors.textPrimary }]}
              >
                {levelInfo.currentLevel.name}
              </ThemedText>
              <ThemedText style={styles.levelLabel}>
                Level {levelInfo.currentLevel.level}
              </ThemedText>

              {levelInfo.nextLevel ? (
                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBarBackground}>
                    <LinearGradient
                      colors={[AppColors.gold, AppColors.saffron]}
                      style={[
                        styles.progressBarFill,
                        { width: `${levelInfo.progress * 100}%` },
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                    />
                  </View>
                  <ThemedText style={styles.progressText}>
                    {levelInfo.sessionsToNextLevel} sessions to{" "}
                    {levelInfo.nextLevel.name}
                  </ThemedText>
                </View>
              ) : (
                <ThemedText style={styles.enlightenedText}>
                  You have reached the highest level
                </ThemedText>
              )}
            </Animated.View>

            <Animated.View
              entering={FadeInDown.delay(200).duration(500)}
              style={styles.statsGrid}
            >
              <View style={styles.statCard}>
                <GlassBackdrop of={styles.statCard} />
                <View style={styles.statCardInner}>
                  <View
                    style={[
                      styles.statIconContainer,
                      { backgroundColor: "rgba(232, 117, 26, 0.12)" },
                    ]}
                  >
                    <Feather name="zap" size={22} color={AppColors.saffron} />
                  </View>
                  <ThemedText
                    style={[styles.statValue, { color: colors.textPrimary }]}
                  >
                    {progress.currentStreak}
                  </ThemedText>
                  <ThemedText
                    style={[styles.statLabel, { color: colors.textSecondary }]}
                  >
                    Day Streak
                  </ThemedText>
                </View>
              </View>

              <View style={styles.statCard}>
                <GlassBackdrop of={styles.statCard} />
                <View style={styles.statCardInner}>
                  <View
                    style={[
                      styles.statIconContainer,
                      { backgroundColor: "rgba(76, 175, 80, 0.12)" },
                    ]}
                  >
                    <Feather
                      name="check-circle"
                      size={22}
                      color={AppColors.success}
                    />
                  </View>
                  <ThemedText
                    style={[styles.statValue, { color: colors.textPrimary }]}
                  >
                    {progress.totalSessions}
                  </ThemedText>
                  <ThemedText
                    style={[styles.statLabel, { color: colors.textSecondary }]}
                  >
                    Sessions
                  </ThemedText>
                </View>
              </View>

              <View style={styles.statCard}>
                <GlassBackdrop of={styles.statCard} />
                <View style={styles.statCardInner}>
                  <View
                    style={[
                      styles.statIconContainer,
                      { backgroundColor: "rgba(212, 168, 67, 0.12)" },
                    ]}
                  >
                    <Feather name="clock" size={22} color={AppColors.gold} />
                  </View>
                  <ThemedText
                    style={[styles.statValue, { color: colors.textPrimary }]}
                  >
                    {formatMinutes(progress.totalMinutes)}
                  </ThemedText>
                  <ThemedText
                    style={[styles.statLabel, { color: colors.textSecondary }]}
                  >
                    Total Time
                  </ThemedText>
                </View>
              </View>

              <View style={styles.statCard}>
                <GlassBackdrop of={styles.statCard} />
                <View style={styles.statCardInner}>
                  <View
                    style={[
                      styles.statIconContainer,
                      { backgroundColor: "rgba(212, 168, 67, 0.12)" },
                    ]}
                  >
                    <Feather name="award" size={22} color={AppColors.gold} />
                  </View>
                  <ThemedText
                    style={[styles.statValue, { color: colors.textPrimary }]}
                  >
                    {progress.longestStreak}
                  </ThemedText>
                  <ThemedText
                    style={[styles.statLabel, { color: colors.textSecondary }]}
                  >
                    Best Streak
                  </ThemedText>
                </View>
              </View>
            </Animated.View>

            {/* 28 Day Challenge card */}
            <Animated.View entering={FadeInDown.delay(260).duration(500)}>
              <Pressable
                testID="button-28-day-challenge"
                onPress={() => (navigation as any).navigate("Challenge")}
                style={styles.challengeCard}
              >
                <LinearGradient
                  colors={["#1a0a2e", "#3d1a7a", "#1a0a2e"]}
                  style={StyleSheet.absoluteFill}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
                <View style={styles.challengeLeft}>
                  <View style={styles.challengeIconBubble}>
                    <Feather name="calendar" size={22} color="#FFD580" />
                  </View>
                  <View>
                    <ThemedText style={styles.challengeTitle}>
                      28 Day Challenge
                    </ThemedText>
                    <ThemedText style={styles.challengeSub}>
                      Build a lasting daily practice
                    </ThemedText>
                  </View>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color="rgba(255,213,128,0.7)"
                />
              </Pressable>
            </Animated.View>

            <Animated.View
              entering={FadeInDown.delay(300).duration(500)}
              style={styles.badgesSection}
            >
              <ThemedText
                style={[styles.sectionTitle, { color: colors.textPrimary }]}
              >
                Achievements
              </ThemedText>
              <View style={styles.badgesGrid}>
                {LEVELS.slice(0, 3).map((level, index) => {
                  const isUnlocked =
                    progress.totalSessions >= level.minSessions;
                  return (
                    <View
                      key={level.level}
                      style={[
                        styles.badgeItem,
                        !isUnlocked ? styles.badgeLocked : null,
                      ]}
                    >
                      <GlassBackdrop of={styles.badgeItem} />
                      <Image
                        source={
                          BADGE_IMAGES[level.badge as keyof typeof BADGE_IMAGES]
                        }
                        style={[
                          styles.badgeImage,
                          !isUnlocked ? styles.badgeImageLocked : null,
                        ]}
                        resizeMode="contain"
                      />
                      <ThemedText
                        style={[
                          styles.badgeName,
                          !isUnlocked ? styles.badgeNameLocked : null,
                        ]}
                      >
                        {level.name}
                      </ThemedText>
                      <ThemedText style={styles.badgeRequirement}>
                        {isUnlocked
                          ? "Unlocked"
                          : `${level.minSessions} sessions`}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>
            </Animated.View>

            {progress.lastMeditationDate ? (
              <Animated.View
                entering={FadeInUp.delay(400).duration(500)}
                style={styles.lastSessionCard}
              >
                <GlassBackdrop of={styles.lastSessionCard} />
                <View style={styles.lastSessionContent}>
                  <View
                    style={[
                      styles.statIconContainer,
                      { backgroundColor: "rgba(232, 117, 26, 0.12)" },
                    ]}
                  >
                    <Feather
                      name="calendar"
                      size={20}
                      color={AppColors.saffron}
                    />
                  </View>
                  <View style={styles.lastSessionText}>
                    <ThemedText
                      style={[
                        styles.lastSessionLabel,
                        { color: colors.textSecondary },
                      ]}
                    >
                      Last meditation
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.lastSessionDate,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {new Date(progress.lastMeditationDate).toLocaleDateString(
                        "en-US",
                        {
                          weekday: "long",
                          month: "short",
                          day: "numeric",
                        },
                      )}
                    </ThemedText>
                  </View>
                </View>
              </Animated.View>
            ) : null}

            {isPremium ? (
              <>
                <Animated.View
                  entering={FadeInDown.delay(500).duration(500)}
                  style={styles.premiumBadgesSection}
                >
                  <ThemedText
                    style={[styles.sectionTitle, { color: colors.textPrimary }]}
                  >
                    Premium Achievements
                  </ThemedText>
                  <View style={styles.badgesGrid}>
                    {PREMIUM_LEVELS.map((level) => {
                      const isUnlocked =
                        progress.totalSessions >= level.minSessions;
                      return (
                        <View
                          key={level.level}
                          style={[
                            styles.badgeItem,
                            styles.premiumBadgeItem,
                            !isUnlocked ? styles.badgeLocked : null,
                          ]}
                        >
                          <GlassBackdrop of={styles.badgeItem} />
                          {isUnlocked ? (
                            <Image
                              source={
                                BADGE_IMAGES[
                                  level.badge as keyof typeof BADGE_IMAGES
                                ]
                              }
                              style={[
                                styles.badgeImage,
                                styles.premiumBadgeImage,
                              ]}
                              resizeMode="contain"
                            />
                          ) : (
                            <View style={styles.premiumLockContainer}>
                              <Feather
                                name="lock"
                                size={24}
                                color={AppColors.gold}
                              />
                            </View>
                          )}
                          <ThemedText
                            style={[
                              styles.badgeName,
                              !isUnlocked ? styles.badgeNameLocked : null,
                            ]}
                          >
                            {level.name}
                          </ThemedText>
                          <ThemedText style={styles.badgeRequirement}>
                            {isUnlocked
                              ? "Unlocked"
                              : `${level.minSessions} sessions`}
                          </ThemedText>
                        </View>
                      );
                    })}
                  </View>
                </Animated.View>

                <Animated.View
                  entering={FadeInDown.delay(600).duration(500)}
                  style={styles.weeklySection}
                >
                  <GlassBackdrop of={styles.weeklySection} />
                  <ThemedText
                    style={[styles.sectionTitle, { color: colors.textPrimary }]}
                  >
                    Weekly Activity
                  </ThemedText>
                  <View style={styles.weeklyRow}>
                    {last7Days.map((day) => {
                      const hadSession = historyDates.has(day);
                      return (
                        <View key={day} style={styles.weeklyDayContainer}>
                          {hadSession ? (
                            <LinearGradient
                              colors={[AppColors.saffron, AppColors.gold]}
                              style={styles.weeklyCircle}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                            />
                          ) : (
                            <View style={styles.weeklyCircleInactive} />
                          )}
                          <ThemedText style={styles.weeklyDayLabel}>
                            {getDayAbbreviation(day)}
                          </ThemedText>
                        </View>
                      );
                    })}
                  </View>
                </Animated.View>

                <Animated.View
                  entering={FadeInDown.delay(700).duration(500)}
                  style={styles.milestonesSection}
                >
                  <ThemedText
                    style={[styles.sectionTitle, { color: colors.textPrimary }]}
                  >
                    Milestones
                  </ThemedText>
                  {MILESTONES.map((milestone) => {
                    const milestoneProgress = getMilestoneProgress(milestone);
                    const isAchieved = milestoneProgress >= 1;
                    const currentValue = getMilestoneCurrentValue(milestone);
                    return (
                      <View
                        key={milestone.id}
                        style={[
                          styles.milestoneCard,
                          isAchieved ? styles.milestoneCardAchieved : null,
                        ]}
                      >
                        <GlassBackdrop of={styles.milestoneCard} />
                        <View style={styles.milestoneHeader}>
                          <View
                            style={[
                              styles.milestoneIconContainer,
                              isAchieved ? styles.milestoneIconAchieved : null,
                            ]}
                          >
                            {isAchieved ? (
                              <Feather
                                name="check-circle"
                                size={22}
                                color={AppColors.saffron}
                              />
                            ) : (
                              <Feather
                                name={milestone.icon}
                                size={22}
                                color={AppColors.gold}
                              />
                            )}
                          </View>
                          <View style={styles.milestoneInfo}>
                            <ThemedText style={styles.milestoneTitle}>
                              {milestone.title}
                            </ThemedText>
                            <ThemedText style={styles.milestoneDescription}>
                              {milestone.description}
                            </ThemedText>
                          </View>
                        </View>
                        <View style={styles.milestoneProgressContainer}>
                          <View style={styles.milestoneProgressBar}>
                            <LinearGradient
                              colors={[AppColors.gold, AppColors.saffron]}
                              style={[
                                styles.milestoneProgressFill,
                                { width: `${milestoneProgress * 100}%` },
                              ]}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 0 }}
                            />
                          </View>
                          <ThemedText style={styles.milestoneProgressText}>
                            {isAchieved
                              ? "Completed"
                              : `${currentValue}/${milestone.target} ${milestone.unit}`}
                          </ThemedText>
                        </View>
                      </View>
                    );
                  })}
                </Animated.View>
              </>
            ) : (
              <>
                <Animated.View
                  entering={FadeInDown.delay(500).duration(500)}
                  style={styles.premiumTeaser}
                >
                  <Pressable
                    style={styles.premiumTeaserCard}
                    onPress={() => navigation.navigate("Premium")}
                    testID="button-go-premium"
                  >
                    <GlassBackdrop of={styles.premiumTeaserCard} />
                    <View style={styles.premiumTeaserIconContainer}>
                      <Feather name="lock" size={28} color={AppColors.gold} />
                    </View>
                    <ThemedText
                      style={[
                        styles.premiumTeaserTitle,
                        { color: colors.textPrimary },
                      ]}
                    >
                      Unlock Advanced Stats
                    </ThemedText>
                    <ThemedText
                      style={[
                        styles.premiumTeaserDescription,
                        { color: colors.textSecondary },
                      ]}
                    >
                      View heatmaps, milestones, and premium badges
                    </ThemedText>
                  </Pressable>
                </Animated.View>

                <Animated.View
                  entering={FadeInDown.delay(600).duration(500)}
                  style={styles.upgradeSection}
                >
                  <ThemedText
                    style={[
                      styles.upgradeSectionTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    Choose a Plan
                  </ThemedText>
                  <View style={styles.upgradeTiersRow}>
                    {/* Monthly */}
                    <View style={styles.upgradeTierCard}>
                      <GlassBackdrop of={styles.upgradeTierCard} />
                      <ThemedText
                        style={[
                          styles.tierPeriod,
                          { color: colors.textSecondary },
                        ]}
                      >
                        Monthly
                      </ThemedText>
                      <View style={styles.tierPriceRow}>
                        <ThemedText
                          style={[
                            styles.tierPrice,
                            { color: colors.textPrimary },
                          ]}
                        >
                          $4.99
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.tierPriceSuffix,
                            { color: colors.textSecondary },
                          ]}
                        >
                          /mo
                        </ThemedText>
                      </View>
                      <Pressable
                        onPress={() => handleUpgrade("monthly")}
                        disabled={purchaseLoading !== null}
                        style={styles.tierButton}
                        testID="button-upgrade-monthly"
                      >
                        <LinearGradient
                          colors={[
                            "rgba(212,168,67,0.22)",
                            "rgba(232,117,26,0.18)",
                          ]}
                          style={styles.tierButtonGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                        >
                          {purchaseLoading === "monthly" ? (
                            <ActivityIndicator
                              size="small"
                              color={AppColors.gold}
                            />
                          ) : (
                            <ThemedText style={styles.tierButtonText}>
                              Subscribe
                            </ThemedText>
                          )}
                        </LinearGradient>
                      </Pressable>
                    </View>

                    {/* Annual — highlighted */}
                    <View
                      style={[
                        styles.upgradeTierCard,
                        styles.upgradeTierCardFeatured,
                      ]}
                    >
                      <LinearGradient
                        colors={[
                          "rgba(212,168,67,0.18)",
                          "rgba(232,117,26,0.10)",
                        ]}
                        style={StyleSheet.absoluteFill}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                      />
                      <View style={styles.bestValueBadge}>
                        <ThemedText style={styles.bestValueText}>
                          Best Value
                        </ThemedText>
                      </View>
                      <ThemedText
                        style={[styles.tierPeriod, { color: AppColors.gold }]}
                      >
                        Annual
                      </ThemedText>
                      <View style={styles.tierPriceRow}>
                        <ThemedText
                          style={[
                            styles.tierPrice,
                            { color: colors.textPrimary },
                          ]}
                        >
                          $60
                        </ThemedText>
                        <ThemedText
                          style={[
                            styles.tierPriceSuffix,
                            { color: colors.textSecondary },
                          ]}
                        >
                          /yr
                        </ThemedText>
                      </View>
                      <ThemedText style={styles.tierSavings}>
                        Save 17%
                      </ThemedText>
                      <Pressable
                        onPress={() => handleUpgrade("annual")}
                        disabled={purchaseLoading !== null}
                        style={styles.tierButton}
                        testID="button-upgrade-annual"
                      >
                        <LinearGradient
                          colors={[AppColors.gold, AppColors.saffron]}
                          style={styles.tierButtonGradient}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                        >
                          {purchaseLoading === "annual" ? (
                            <ActivityIndicator size="small" color="#fff" />
                          ) : (
                            <ThemedText
                              style={[
                                styles.tierButtonText,
                                styles.tierButtonTextFeatured,
                              ]}
                            >
                              Subscribe
                            </ThemedText>
                          )}
                        </LinearGradient>
                      </Pressable>
                    </View>
                  </View>
                </Animated.View>
              </>
            )}
          </>
        ) : (
          <View style={styles.emptyState}>
            <Image
              source={require("../assets/empty-wisdom.png")}
              style={styles.emptyImage}
              resizeMode="contain"
            />
            <ThemedText style={styles.emptyTitle}>
              Begin Your Journey
            </ThemedText>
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
    lineHeight: 36,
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
    lineHeight: 40,
    fontWeight: "700",
    color: AppColors.textPrimary,
  },
  statLabel: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginTop: Spacing.xs,
  },
  challengeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(100,60,220,0.4)",
  },
  challengeLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  challengeIconBubble: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,213,128,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  challengeTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFD580",
  },
  challengeSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    marginTop: 2,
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
  premiumBadgesSection: {
    marginTop: Spacing["3xl"],
    marginBottom: Spacing["3xl"],
  },
  premiumBadgeItem: {
    borderWidth: 2,
    borderColor: AppColors.gold,
  },
  premiumBadgeImage: {
    borderWidth: 2,
    borderColor: AppColors.goldLight,
  },
  premiumLockContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(212, 168, 67, 0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  weeklySection: {
    marginBottom: Spacing["3xl"],
    borderRadius: 22,
    padding: Spacing.lg,
    overflow: "hidden",
  },
  weeklyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.subtle,
  },
  weeklyDayContainer: {
    alignItems: "center",
    gap: Spacing.sm,
  },
  weeklyCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  weeklyCircleInactive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
  },
  weeklyDayLabel: {
    fontSize: 11,
    color: AppColors.textSecondary,
    fontWeight: "500",
  },
  milestonesSection: {
    marginBottom: Spacing["3xl"],
    gap: Spacing.md,
  },
  milestoneCard: {

    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: "transparent",
    ...Shadows.subtle,
  },
  milestoneCardAchieved: {
    borderColor: AppColors.gold,
    ...Shadows.goldGlow,
  },
  milestoneHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  milestoneIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(212, 168, 67, 0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  milestoneIconAchieved: {
    backgroundColor: "rgba(232, 117, 26, 0.12)",
  },
  milestoneInfo: {
    flex: 1,
  },
  milestoneTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: AppColors.textPrimary,
  },
  milestoneDescription: {
    fontSize: 12,
    color: AppColors.textSecondary,
    marginTop: 2,
  },
  milestoneProgressContainer: {
    gap: Spacing.xs,
  },
  milestoneProgressBar: {
    height: 6,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    borderRadius: 3,
    overflow: "hidden",
  },
  milestoneProgressFill: {
    height: "100%",
    borderRadius: 3,
  },
  milestoneProgressText: {
    fontSize: 11,
    color: AppColors.textSecondary,
    textAlign: "right",
  },
  premiumTeaser: {
    marginTop: Spacing["3xl"],
  },
  premiumTeaserCard: {

    borderRadius: BorderRadius.lg,
    padding: Spacing["2xl"],
    borderWidth: 2,
    borderColor: AppColors.gold,
    alignItems: "center",
    ...Shadows.subtle,
  },
  premiumTeaserIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(212, 168, 67, 0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  premiumTeaserTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  premiumTeaserDescription: {
    fontSize: 14,
    color: AppColors.textSecondary,
    textAlign: "center",
  },
  upgradeSection: {
    marginTop: Spacing.xl,
    marginBottom: Spacing["3xl"],
  },
  upgradeSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: AppColors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  upgradeTiersRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  upgradeTierCard: {
    flex: 1,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    alignItems: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.18)",
    ...Shadows.subtle,
  },
  upgradeTierCardFeatured: {
    borderColor: AppColors.gold,
    borderWidth: 2,
    ...Shadows.goldGlow,
  },
  bestValueBadge: {
    backgroundColor: AppColors.gold,
    borderRadius: 10,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    marginBottom: Spacing.sm,
  },
  bestValueText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tierPeriod: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    color: AppColors.textSecondary,
    marginBottom: Spacing.xs,
  },
  tierPriceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: Spacing.xs,
  },
  tierPrice: {
    fontSize: 28,
    fontWeight: "800",
    color: AppColors.textPrimary,
    lineHeight: 34,
  },
  tierPriceSuffix: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginBottom: 4,
    marginLeft: 2,
  },
  tierSavings: {
    fontSize: 11,
    color: AppColors.saffron,
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  tierButton: {
    width: "100%",
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    marginTop: Spacing.sm,
  },
  tierButtonGradient: {
    paddingVertical: Spacing.sm,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "rgba(212,168,67,0.3)",
    minHeight: 36,
  },
  tierButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: AppColors.gold,
  },
  tierButtonTextFeatured: {
    color: "#fff",
  },
});
