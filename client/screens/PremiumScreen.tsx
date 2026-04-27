import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { usePremium, PREMIUM_PRICES } from "@/lib/premium";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SW, height: SH } = Dimensions.get("window");
const SHIMMER_WIDTH = SW * 0.55;

type TierKey = "monthly" | "annual" | "lifetime";

const FEATURES = [
  { icon: "image" as const, label: "Visual Packs" },
  { icon: "sun" as const, label: "Sacred Mode" },
  { icon: "bar-chart-2" as const, label: "Advanced Stats" },
  { icon: "award" as const, label: "Premium Badges" },
];

const TIERS: { key: TierKey; title: string; price: string; sub: string; badge?: string }[] = [
  { key: "monthly", title: "Monthly", price: "$4.99", sub: "/month" },
  { key: "annual", title: "Annual", price: "$60", sub: "/year", badge: "Save 17%" },
  { key: "lifetime", title: "Lifetime", price: "$200", sub: "one-time", badge: "Best Value" },
];

export default function PremiumScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium, tier, purchaseMonthly, purchaseAnnual, purchaseLifetime, restorePurchases } = usePremium();

  const [selectedTier, setSelectedTier] = useState<TierKey>("annual");
  const [purchasing, setPurchasing] = useState(false);
  const [success, setSuccess] = useState(false);

  const shimmerX = useSharedValue(-SW - SHIMMER_WIDTH);
  const shimmer2X = useSharedValue(-SW - SHIMMER_WIDTH);

  useEffect(() => {
    const startShimmer = () => {
      shimmerX.value = -SW - SHIMMER_WIDTH;
      shimmerX.value = withRepeat(
        withTiming(SW + SHIMMER_WIDTH, {
          duration: 2800,
          easing: Easing.inOut(Easing.ease),
        }),
        -1,
        false
      );
    };
    const startShimmer2 = () => {
      shimmer2X.value = -SW - SHIMMER_WIDTH;
      shimmer2X.value = withDelay(
        1400,
        withRepeat(
          withTiming(SW + SHIMMER_WIDTH, {
            duration: 2800,
            easing: Easing.inOut(Easing.ease),
          }),
          -1,
          false
        )
      );
    };
    startShimmer();
    startShimmer2();
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }],
  }));

  const shimmer2Style = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmer2X.value }],
  }));

  const handlePurchase = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setPurchasing(true);
    let result = false;
    try {
      if (selectedTier === "monthly") result = await purchaseMonthly();
      else if (selectedTier === "annual") result = await purchaseAnnual();
      else result = await purchaseLifetime();
      if (result) setSuccess(true);
    } finally {
      setPurchasing(false);
    }
  };

  const handleRestore = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPurchasing(true);
    try {
      const result = await restorePurchases();
      if (result) setSuccess(true);
    } finally {
      setPurchasing(false);
    }
  };

  if (isPremium || success) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[AppColors.background, "#F0D89A"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
        <View style={[styles.successContainer, { paddingTop: headerHeight + Spacing.xl, paddingBottom: insets.bottom + Spacing["3xl"] }]}>
          <Animated.View entering={FadeInDown.duration(600)} style={styles.successContent}>
            <View style={styles.checkCircle}>
              <Feather name="check" size={48} color={AppColors.surface} />
            </View>
            <ThemedText style={styles.successTitle}>Welcome to Premium</ThemedText>
            {tier ? (
              <ThemedText style={styles.successSub}>
                {PREMIUM_PRICES[tier].description} Plan Active
              </ThemedText>
            ) : null}
            <ThemedText style={styles.successMessage}>
              Enjoy all premium features on your spiritual journey.
            </ThemedText>
          </Animated.View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      <LinearGradient
        colors={["#FDF8EE", "#F5E8C0", "#F0D89A"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      {/* Diagonal shimmer sweeps */}
      <Animated.View
        style={[styles.shimmerContainer, shimmerStyle]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={[
            "transparent",
            "rgba(255,255,255,0.0)",
            "rgba(255,220,100,0.22)",
            "rgba(255,255,255,0.38)",
            "rgba(255,220,100,0.22)",
            "rgba(255,255,255,0.0)",
            "transparent",
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>
      <Animated.View
        style={[styles.shimmerContainer, shimmer2Style]}
        pointerEvents="none"
      >
        <LinearGradient
          colors={[
            "transparent",
            "rgba(255,255,255,0.0)",
            "rgba(212,168,67,0.15)",
            "rgba(255,255,255,0.25)",
            "rgba(212,168,67,0.15)",
            "rgba(255,255,255,0.0)",
            "transparent",
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.shimmerGradient}
        />
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing["3xl"],
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Back button row */}
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          testID="button-premium-back"
        >
          <View style={styles.backBubble}>
            <Feather name="arrow-left" size={18} color={AppColors.textPrimary} />
          </View>
          <ThemedText style={styles.backLabel}>Back</ThemedText>
        </Pressable>

        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
          <ThemedText style={styles.heading}>Go Premium</ThemedText>
          <ThemedText style={styles.subheading}>
            Unlock the full power of your practice
          </ThemedText>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(500).delay(200)} style={styles.featureList}>
          {FEATURES.map((f) => (
            <View key={f.label} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Feather name={f.icon} size={18} color={AppColors.gold} />
              </View>
              <ThemedText style={styles.featureLabel}>{f.label}</ThemedText>
            </View>
          ))}
        </Animated.View>

        {TIERS.map((t, index) => {
          const isSelected = selectedTier === t.key;
          return (
            <Animated.View key={t.key} entering={FadeInDown.duration(500).delay(300 + index * 80)}>
              <Pressable
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setSelectedTier(t.key);
                }}
                style={[
                  styles.tierCard,
                  isSelected ? styles.tierCardSelected : null,
                ]}
              >
                <View style={styles.tierLeft}>
                  <View style={[styles.radio, isSelected ? styles.radioSelected : null]}>
                    {isSelected ? <View style={styles.radioDot} /> : null}
                  </View>
                  <View>
                    <ThemedText style={styles.tierTitle}>{t.title}</ThemedText>
                    <ThemedText style={styles.tierSub}>
                      {t.price} {t.sub}
                    </ThemedText>
                  </View>
                </View>
                {t.badge ? (
                  <View style={styles.badge}>
                    <ThemedText style={styles.badgeText}>{t.badge}</ThemedText>
                  </View>
                ) : null}
              </Pressable>
            </Animated.View>
          );
        })}

        <Animated.View entering={FadeInDown.duration(500).delay(600)}>
          <Pressable
            testID="button-unlock-premium"
            onPress={handlePurchase}
            disabled={purchasing}
            style={styles.ctaWrapper}
          >
            <LinearGradient
              colors={[AppColors.saffron, AppColors.goldDeep]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.ctaButton}
            >
              {purchasing ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <ThemedText style={styles.ctaText}>Unlock Premium</ThemedText>
              )}
            </LinearGradient>
          </Pressable>

          <Pressable onPress={handleRestore} style={styles.restoreButton}>
            <ThemedText style={styles.restoreText}>Restore Purchases</ThemedText>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
    overflow: "hidden",
  },
  shimmerContainer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: SHIMMER_WIDTH,
    transform: [{ skewX: "-18deg" }],
  },
  shimmerGradient: {
    flex: 1,
    width: SHIMMER_WIDTH,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  backBubble: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.08)",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.10)",
    justifyContent: "center",
    alignItems: "center",
  },
  backLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: AppColors.textPrimary,
  },
  heading: {
    fontSize: 32,
    fontWeight: "700",
    color: AppColors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing.xs,
  },
  subheading: {
    fontSize: 16,
    color: AppColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing["2xl"],
  },
  featureList: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing["2xl"],
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  featureIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(212, 168, 67, 0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  featureLabel: {
    fontSize: 16,
    fontWeight: "500",
    color: AppColors.textPrimary,
  },
  tierCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  tierCardSelected: {
    borderColor: AppColors.saffron,
    backgroundColor: "rgba(232, 117, 26, 0.06)",
  },
  tierLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: AppColors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  radioSelected: {
    borderColor: AppColors.saffron,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: AppColors.saffron,
  },
  tierTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: AppColors.textPrimary,
  },
  tierSub: {
    fontSize: 14,
    color: AppColors.textSecondary,
    marginTop: 2,
  },
  badge: {
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.xs,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: AppColors.goldDeep,
  },
  ctaWrapper: {
    marginTop: Spacing.xl,
    ...Shadows.saffronGlow,
    borderRadius: BorderRadius.xl,
  },
  ctaButton: {
    height: 56,
    borderRadius: BorderRadius.xl,
    justifyContent: "center",
    alignItems: "center",
  },
  ctaText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  restoreButton: {
    marginTop: Spacing.lg,
    marginBottom: Spacing["3xl"],
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  restoreText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    textDecorationLine: "underline",
  },
  successContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  successContent: {
    alignItems: "center",
  },
  checkCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: AppColors.success,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing["2xl"],
    ...Shadows.goldGlow,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  successSub: {
    fontSize: 16,
    fontWeight: "600",
    color: AppColors.saffron,
    marginBottom: Spacing.lg,
  },
  successMessage: {
    fontSize: 16,
    color: AppColors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
  },
});
