import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Dimensions,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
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
import { Platform } from "react-native";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { usePremium } from "@/lib/premium";
import {
  getSubscriptionProducts,
  PRODUCT_IDS,
  type IAPProduct,
  type ProductId,
} from "@/lib/iap";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SW } = Dimensions.get("window");
const SHIMMER_WIDTH = SW * 0.55;

const PRIVACY_POLICY_URL =
  "https://cookupsunny.github.io/Shiva-The-Ultimate-Mantra/privacy.html";
// Apple standard EULA (accepted by App Review for subscription apps)
const TERMS_URL =
  "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

const FEATURES = [
  { icon: "image" as const, label: "Sacred Visual Packs" },
  { icon: "sun" as const, label: "Sacred Mode" },
  { icon: "bar-chart-2" as const, label: "Advanced Stats" },
  { icon: "award" as const, label: "Premium Badges" },
  { icon: "calendar" as const, label: "28-Day Challenge" },
  { icon: "book" as const, label: "Meditation Journal" },
];

function computeSavingsBadge(products: IAPProduct[]): string | null {
  const monthly = products.find((p) => p.id === PRODUCT_IDS.monthly);
  const annual = products.find((p) => p.id === PRODUCT_IDS.annual);
  if (!monthly || !annual) return null;

  // Try to parse numeric prices for savings math
  const parsePrice = (lp: string): number | null => {
    const n = parseFloat(lp.replace(/[^0-9.]/g, ""));
    return isNaN(n) ? null : n;
  };

  const mPrice = parsePrice(monthly.displayPrice);
  const aPrice = parsePrice(annual.displayPrice);

  if (mPrice !== null && aPrice !== null && aPrice < mPrice * 12) {
    const yearlyIfMonthly = mPrice * 12;
    const savings = Math.round(((yearlyIfMonthly - aPrice) / yearlyIfMonthly) * 100);
    return savings > 0 ? `Save ${savings}%` : null;
  }
  return null;
}

export default function PremiumScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium, tier, purchaseMonthly, purchaseAnnual, restorePurchases } =
    usePremium();

  const [selectedTier, setSelectedTier] = useState<ProductId>(PRODUCT_IDS.annual);
  const [purchasing, setPurchasing] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [success, setSuccess] = useState(false);
  const [products, setProducts] = useState<IAPProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(Platform.OS !== "web");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const shimmerX = useSharedValue(-SW - SHIMMER_WIDTH);
  const shimmer2X = useSharedValue(-SW - SHIMMER_WIDTH);

  useEffect(() => {
    shimmerX.value = withRepeat(
      withTiming(SW + SHIMMER_WIDTH, {
        duration: 2800,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      false
    );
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
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") return;
    (async () => {
      try {
        const fetched = await getSubscriptionProducts();
        setProducts(fetched);
      } catch {
        // Products unavailable (Expo Go / no StoreKit) — use display-only fallback
      } finally {
        setProductsLoading(false);
      }
    })();
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }],
  }));
  const shimmer2Style = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmer2X.value }],
  }));

  const handlePurchase = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setErrorMsg(null);
    setPurchasing(true);
    try {
      const ok =
        selectedTier === PRODUCT_IDS.monthly
          ? await purchaseMonthly()
          : await purchaseAnnual();
      if (ok) setSuccess(true);
    } finally {
      setPurchasing(false);
    }
  }, [selectedTier, purchaseMonthly, purchaseAnnual]);

  const handleRestore = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setErrorMsg(null);
    setRestoring(true);
    try {
      const ok = await restorePurchases();
      if (ok) {
        setSuccess(true);
      } else {
        setErrorMsg("No active subscription found for your Apple ID.");
      }
    } finally {
      setRestoring(false);
    }
  }, [restorePurchases]);

  const tierLabel = (id: ProductId): string => {
    const p = products.find((pr) => pr.id === id);
    if (p?.displayPrice) return p.displayPrice;
    return id === PRODUCT_IDS.monthly ? "$9.99" : "$79.99";
  };

  const savingsBadge = computeSavingsBadge(products);

  // ── Success / already premium state ─────────────────────────────────────
  if (isPremium || success) {
    const planLabel =
      tier === "monthly" ? "Monthly" : tier === "annual" ? "Annual" : "Premium";
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[AppColors.background, "#F0D89A"]}
          style={StyleSheet.absoluteFill}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
        />
        <View
          style={[
            styles.successContainer,
            {
              paddingTop: insets.top + Spacing["3xl"],
              paddingBottom: insets.bottom + Spacing["3xl"],
            },
          ]}
        >
          <Animated.View entering={FadeInDown.duration(600)} style={styles.successContent}>
            <View style={styles.checkCircle}>
              <Feather name="check" size={48} color={AppColors.surface} />
            </View>
            <ThemedText style={styles.successTitle}>Welcome to Premium</ThemedText>
            <ThemedText style={styles.successSub}>{planLabel} Plan Active</ThemedText>
            <ThemedText style={styles.successMessage}>
              Enjoy all premium features on your spiritual journey.
            </ThemedText>
            <Pressable
              onPress={() => navigation.goBack()}
              style={styles.successBack}
              testID="button-premium-back"
            >
              <ThemedText style={styles.successBackText}>Continue</ThemedText>
            </Pressable>
          </Animated.View>
        </View>
      </View>
    );
  }

  // ── Tier row data ────────────────────────────────────────────────────────
  const tiers: {
    id: ProductId;
    title: string;
    priceLabel: string;
    sub: string;
    badge?: string;
  }[] = [
    {
      id: PRODUCT_IDS.monthly,
      title: "Monthly",
      priceLabel: tierLabel(PRODUCT_IDS.monthly),
      sub: "/month",
    },
    {
      id: PRODUCT_IDS.annual,
      title: "Annual",
      priceLabel: tierLabel(PRODUCT_IDS.annual),
      sub: "/year",
      badge: savingsBadge ?? "Best Value",
    },
  ];

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={["#FDF8EE", "#F5E8C0", "#F0D89A"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      {/* Shimmer sweeps */}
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

      {/* Custom header */}
      <View style={[styles.customHeader, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.closeButton}
          testID="button-premium-close"
        >
          <Feather name="x" size={22} color={AppColors.textPrimary} />
        </Pressable>
        <ThemedText style={styles.headerTitle}>Go Premium</ThemedText>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingTop: Spacing.lg, paddingBottom: insets.bottom + Spacing["3xl"] },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
          <ThemedText style={styles.subheading}>
            Unlock the full power of your practice
          </ThemedText>
        </Animated.View>

        {/* Feature list */}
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

        {/* Subscription tier cards */}
        {productsLoading ? (
          <ActivityIndicator
            color={AppColors.saffron}
            style={{ marginVertical: Spacing["2xl"] }}
          />
        ) : (
          tiers.map((t, index) => {
            const isSelected = selectedTier === t.id;
            return (
              <Animated.View
                key={t.id}
                entering={FadeInDown.duration(500).delay(300 + index * 80)}
              >
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setSelectedTier(t.id);
                  }}
                  style={[styles.tierCard, isSelected ? styles.tierCardSelected : null]}
                  testID={`button-tier-${t.id}`}
                >
                  <View style={styles.tierLeft}>
                    <View style={[styles.radio, isSelected ? styles.radioSelected : null]}>
                      {isSelected ? <View style={styles.radioDot} /> : null}
                    </View>
                    <View>
                      <ThemedText style={styles.tierTitle}>{t.title}</ThemedText>
                      <ThemedText style={styles.tierSub}>
                        {t.priceLabel}
                        {t.sub}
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
          })
        )}

        {/* Error message */}
        {errorMsg ? (
          <ThemedText style={styles.errorText}>{errorMsg}</ThemedText>
        ) : null}

        {/* CTA button */}
        <Animated.View entering={FadeInDown.duration(500).delay(600)}>
          <Pressable
            testID="button-unlock-premium"
            onPress={handlePurchase}
            disabled={purchasing || restoring}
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

          {/* Restore Purchases — required by Apple */}
          <Pressable
            onPress={handleRestore}
            disabled={purchasing || restoring}
            style={styles.restoreButton}
            testID="button-restore-purchases"
          >
            {restoring ? (
              <ActivityIndicator color={AppColors.textSecondary} size="small" />
            ) : (
              <ThemedText style={styles.restoreText}>Restore Purchases</ThemedText>
            )}
          </Pressable>

          {/* Apple-required subscription disclosure */}
          <View style={styles.disclosureBox}>
            <ThemedText style={styles.disclosureText}>
              Payment will be charged to your Apple ID account at confirmation of
              purchase. Subscription automatically renews unless it is canceled at
              least 24 hours before the end of the current period. Your account will
              be charged for renewal within 24 hours prior to the end of the current
              period. You can manage and cancel your subscriptions by going to your
              account settings on the App Store after purchase.
            </ThemedText>
          </View>

          {/* Privacy Policy & Terms links — required by Apple */}
          <View style={styles.legalRow}>
            <Pressable
              onPress={() => Linking.openURL(PRIVACY_POLICY_URL)}
              testID="button-privacy-policy"
            >
              <ThemedText style={styles.legalLink}>Privacy Policy</ThemedText>
            </Pressable>
            <ThemedText style={styles.legalSeparator}> · </ThemedText>
            <Pressable
              onPress={() => Linking.openURL(TERMS_URL)}
              testID="button-terms-of-service"
            >
              <ThemedText style={styles.legalLink}>Terms of Use (EULA)</ThemedText>
            </Pressable>
          </View>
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
  customHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.07)",
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    color: AppColors.textPrimary,
    letterSpacing: 0.4,
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  subheading: {
    fontSize: 15,
    color: AppColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing.xl,
    marginTop: Spacing.xs,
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
  errorText: {
    fontSize: 14,
    color: "#C0392B",
    textAlign: "center",
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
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
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  restoreText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    textDecorationLine: "underline",
  },
  disclosureBox: {
    marginTop: Spacing.xl,
    paddingHorizontal: Spacing.xs,
  },
  disclosureText: {
    fontSize: 11,
    color: AppColors.textSecondary,
    textAlign: "center",
    lineHeight: 16,
  },
  legalRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  legalLink: {
    fontSize: 12,
    color: AppColors.saffron,
    textDecorationLine: "underline",
  },
  legalSeparator: {
    fontSize: 12,
    color: AppColors.textSecondary,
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
    marginBottom: Spacing["2xl"],
  },
  successBack: {
    paddingHorizontal: Spacing["2xl"],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xl,
    backgroundColor: AppColors.saffron,
  },
  successBackText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
  },
});
