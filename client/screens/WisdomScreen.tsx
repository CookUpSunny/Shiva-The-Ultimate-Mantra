import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  Image,
  ScrollView,
  Pressable,
  useWindowDimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { ScreenHero } from "@/components/divine/ScreenHero";
import { DivineArt } from "@/constants/divine";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import {
  WISDOM_DATA,
  MANTRA_DATA,
  WisdomCard as WisdomCardType,
} from "@/lib/wisdom-data";
import { useTheme } from "@/lib/theme-context";

interface WisdomCardProps {
  card: WisdomCardType;
  index: number;
}

function WisdomCard({ card, index }: WisdomCardProps) {
  const [expanded, setExpanded] = useState(false);
  const rotateValue = useSharedValue(0);
  const { colors } = useTheme();

  const toggleExpanded = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpanded((prev) => !prev);
    rotateValue.value = withTiming(expanded ? 0 : 1, { duration: 200 });
  }, [expanded, rotateValue]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotateValue.value * 180}deg` }],
  }));

  return (
    <Animated.View entering={FadeInDown.delay(100 + index * 80).duration(400)}>
      <Pressable
        onPress={toggleExpanded}
        style={[styles.wisdomCard, { backgroundColor: colors.surface }]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.categoryBadge}>
            <ThemedText style={styles.categoryText}>{card.category}</ThemedText>
          </View>
          <Animated.View style={chevronStyle}>
            <Feather
              name="chevron-down"
              size={20}
              color={colors.textSecondary}
            />
          </Animated.View>
        </View>

        <ThemedText style={[styles.cardTitle, { color: colors.textPrimary }]}>
          {card.title}
        </ThemedText>

        <ThemedText
          style={[styles.cardExcerpt, { color: colors.textSecondary }]}
          numberOfLines={expanded ? undefined : 2}
        >
          {expanded ? card.fullText : card.excerpt}
        </ThemedText>

        {!expanded ? (
          <ThemedText style={styles.readMore}>Tap to read more</ThemedText>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

function MantraSection() {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const { colors } = useTheme();

  const toggleSection = useCallback((section: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedSection((prev) => (prev === section ? null : section));
  }, []);

  return (
    <Animated.View
      entering={FadeInDown.delay(50).duration(500)}
      style={[styles.mantraContainer, { backgroundColor: colors.surface }]}
    >
      <LinearGradient
        colors={[
          "rgba(212, 168, 67, 0.12)",
          "rgba(212, 168, 67, 0.03)",
          "transparent",
        ]}
        style={styles.mantraGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.mantraHeaderRow}>
        <Feather name="sun" size={20} color={AppColors.saffron} />
        <ThemedText style={styles.mantraSectionLabel}>Shiva Mantra</ThemedText>
      </View>

      <ThemedText style={[styles.mantraTitle, { color: colors.textPrimary }]}>
        {MANTRA_DATA.title}
      </ThemedText>
      <ThemedText
        style={[styles.mantraSubtitle, { color: colors.textSecondary }]}
      >
        {MANTRA_DATA.subtitle}
      </ThemedText>

      <View style={styles.sanskritBox}>
        <ThemedText style={styles.sanskritText}>
          {MANTRA_DATA.sanskrit}
        </ThemedText>
      </View>

      <View style={styles.transliterationBox}>
        <ThemedText
          style={[styles.transliterationLabel, { color: colors.textSecondary }]}
        >
          Transliteration
        </ThemedText>
        <ThemedText
          style={[styles.transliterationText, { color: colors.textPrimary }]}
        >
          {MANTRA_DATA.transliteration}
        </ThemedText>
      </View>

      <View style={styles.meaningSection}>
        <ThemedText
          style={[styles.subSectionTitle, { color: colors.textPrimary }]}
        >
          Word-by-Word Meaning
        </ThemedText>
        {MANTRA_DATA.meaning.map((verse, i) => (
          <View key={i} style={styles.meaningRow}>
            <ThemedText style={styles.meaningLabel}>{verse.label}</ThemedText>
            <ThemedText style={styles.meaningText}>{verse.text}</ThemedText>
          </View>
        ))}
      </View>

      <CollapsibleList
        title="Significance & Origin"
        icon="star"
        items={MANTRA_DATA.significance}
        expanded={expandedSection === "significance"}
        onToggle={() => toggleSection("significance")}
      />

      <CollapsibleList
        title="Benefits & Usage"
        icon="heart"
        items={MANTRA_DATA.benefits}
        expanded={expandedSection === "benefits"}
        onToggle={() => toggleSection("benefits")}
      />

      <CollapsibleList
        title="Practice Recommendations"
        icon="compass"
        items={MANTRA_DATA.practice}
        expanded={expandedSection === "practice"}
        onToggle={() => toggleSection("practice")}
      />
    </Animated.View>
  );
}

interface CollapsibleListProps {
  title: string;
  icon: React.ComponentProps<typeof Feather>["name"];
  items: string[];
  expanded: boolean;
  onToggle: () => void;
}

function CollapsibleList({
  title,
  icon,
  items,
  expanded,
  onToggle,
}: CollapsibleListProps) {
  const rotateValue = useSharedValue(expanded ? 1 : 0);
  const { colors } = useTheme();

  React.useEffect(() => {
    rotateValue.value = withTiming(expanded ? 1 : 0, { duration: 200 });
  }, [expanded, rotateValue]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotateValue.value * 180}deg` }],
  }));

  return (
    <View style={styles.collapsibleContainer}>
      <Pressable onPress={onToggle} style={styles.collapsibleHeader}>
        <View style={styles.collapsibleHeaderLeft}>
          <View style={styles.collapsibleIconContainer}>
            <Feather name={icon} size={16} color={AppColors.saffron} />
          </View>
          <ThemedText
            style={[styles.collapsibleTitle, { color: colors.textPrimary }]}
          >
            {title}
          </ThemedText>
        </View>
        <Animated.View style={chevronStyle}>
          <Feather name="chevron-down" size={18} color={colors.textSecondary} />
        </Animated.View>
      </Pressable>
      {expanded ? (
        <View style={styles.collapsibleContent}>
          {items.map((item, i) => (
            <View key={i} style={styles.bulletRow}>
              <View style={styles.bullet} />
              <ThemedText
                style={[styles.bulletText, { color: colors.textSecondary }]}
              >
                {item}
              </ThemedText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function WisdomScreen() {
  const { height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={colors.backgroundGradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      <ScreenHero
        image={DivineArt.shivaDoorway}
        height={windowHeight * 0.58}
        fadeTo={colors.background}
      />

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
      >
        {/* Journal entry point */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <Pressable
            testID="button-open-journal"
            onPress={() => navigation.navigate("Journal")}
            style={styles.journalBanner}
          >
            <LinearGradient
              colors={["#0d1a2e", "#163356", "#0d1a2e"]}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <View style={styles.journalBannerLeft}>
              <View style={styles.journalIconBubble}>
                <Feather name="edit-3" size={20} color="#7EAFFF" />
              </View>
              <View>
                <ThemedText style={styles.journalBannerTitle}>
                  My Journal
                </ThemedText>
                <ThemedText style={styles.journalBannerSub}>
                  Record your spiritual reflections
                </ThemedText>
              </View>
            </View>
            <Feather
              name="chevron-right"
              size={20}
              color="rgba(126,175,255,0.7)"
            />
          </Pressable>
        </Animated.View>

        <MantraSection />

        <ThemedText
          style={[styles.insightsSectionTitle, { color: colors.textPrimary }]}
        >
          Spiritual Insights
        </ThemedText>

        {WISDOM_DATA.length > 0 ? (
          <View style={styles.cardsList}>
            {WISDOM_DATA.map((card, index) => (
              <WisdomCard key={card.id} card={card} index={index} />
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Image
              source={require("../assets/empty-wisdom.png")}
              style={styles.emptyImage}
              resizeMode="contain"
            />
            <ThemedText style={styles.emptyTitle}>
              More Wisdom Coming
            </ThemedText>
            <ThemedText style={styles.emptyText}>
              We are preparing sacred teachings for your spiritual journey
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
  pageTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  pageSubtitle: {
    fontSize: 15,
    color: AppColors.textSecondary,
    marginBottom: Spacing["2xl"],
    lineHeight: 22,
  },
  journalBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(60,100,220,0.35)",
  },
  journalBannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  journalIconBubble: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "rgba(126,175,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  journalBannerTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#7EAFFF",
  },
  journalBannerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    marginTop: 2,
  },
  insightsSectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginTop: Spacing["3xl"],
    marginBottom: Spacing.lg,
  },
  cardsList: {
    gap: Spacing.lg,
  },
  wisdomCard: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderLeftWidth: 3,
    borderLeftColor: AppColors.gold,
    ...Shadows.subtle,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  categoryBadge: {
    backgroundColor: "rgba(212, 168, 67, 0.12)",
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
    color: AppColors.gold,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: AppColors.textPrimary,
    marginBottom: Spacing.sm,
  },
  cardExcerpt: {
    fontSize: 14,
    color: AppColors.textSecondary,
    lineHeight: 22,
  },
  readMore: {
    fontSize: 13,
    color: AppColors.saffron,
    marginTop: Spacing.sm,
    fontWeight: "500",
  },

  mantraContainer: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: AppColors.border,
    overflow: "hidden",
    ...Shadows.card,
  },
  mantraGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
  },
  mantraHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  mantraSectionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: AppColors.saffron,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  mantraTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  mantraSubtitle: {
    fontSize: 14,
    color: AppColors.textSecondary,
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  sanskritBox: {
    backgroundColor: "rgba(212, 168, 67, 0.08)",
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  sanskritText: {
    fontSize: 20,
    color: AppColors.saffron,
    textAlign: "center",
    lineHeight: 34,
    fontWeight: "500",
  },
  transliterationBox: {
    backgroundColor: "rgba(212, 168, 67, 0.05)",
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  transliterationLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: AppColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  transliterationText: {
    fontSize: 16,
    color: AppColors.textPrimary,
    lineHeight: 26,
    fontStyle: "italic",
  },
  meaningSection: {
    marginBottom: Spacing.xl,
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: AppColors.textPrimary,
    marginBottom: Spacing.md,
  },
  meaningRow: {
    marginBottom: Spacing.md,
    paddingLeft: Spacing.sm,
    borderLeftWidth: 2,
    borderLeftColor: AppColors.gold,
    paddingVertical: Spacing.xs,
  },
  meaningLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: AppColors.saffron,
    marginBottom: 2,
  },
  meaningText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    lineHeight: 20,
  },

  collapsibleContainer: {
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingTop: Spacing.md,
    marginTop: Spacing.sm,
  },
  collapsibleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  collapsibleHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  collapsibleIconContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(232, 117, 26, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  collapsibleTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: AppColors.textPrimary,
  },
  collapsibleContent: {
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
    gap: Spacing.sm,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: AppColors.gold,
    marginTop: 8,
    flexShrink: 0,
  },
  bulletText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    lineHeight: 21,
    flex: 1,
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
