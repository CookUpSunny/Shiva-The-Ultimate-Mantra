import React, { useState, useCallback } from "react";
import { View, StyleSheet, Image, ScrollView, Pressable } from "react-native";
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
import { AppColors, Spacing, BorderRadius } from "@/constants/theme";
import { WISDOM_DATA, MANTRA_DATA, WisdomCard as WisdomCardType } from "@/lib/wisdom-data";

interface WisdomCardProps {
  card: WisdomCardType;
  index: number;
}

function WisdomCard({ card, index }: WisdomCardProps) {
  const [expanded, setExpanded] = useState(false);
  const rotateValue = useSharedValue(0);

  const toggleExpanded = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpanded(prev => !prev);
    rotateValue.value = withTiming(expanded ? 0 : 1, { duration: 200 });
  }, [expanded, rotateValue]);

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotateValue.value * 180}deg` }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(100 + index * 80).duration(400)}
    >
      <Pressable onPress={toggleExpanded} style={styles.wisdomCard}>
        <View style={styles.cardHeader}>
          <View style={styles.categoryBadge}>
            <ThemedText style={styles.categoryText}>{card.category}</ThemedText>
          </View>
          <Animated.View style={chevronStyle}>
            <Feather name="chevron-down" size={20} color={AppColors.textSecondary} />
          </Animated.View>
        </View>

        <ThemedText style={styles.cardTitle}>{card.title}</ThemedText>
        
        <ThemedText style={styles.cardExcerpt} numberOfLines={expanded ? undefined : 2}>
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

  const toggleSection = useCallback((section: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedSection(prev => (prev === section ? null : section));
  }, []);

  return (
    <Animated.View entering={FadeInDown.delay(50).duration(500)} style={styles.mantraContainer}>
      <LinearGradient
        colors={["rgba(255, 107, 53, 0.12)", "rgba(255, 107, 53, 0.03)", "transparent"]}
        style={styles.mantraGradient}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.mantraHeaderRow}>
        <Feather name="sun" size={20} color={AppColors.saffron} />
        <ThemedText style={styles.mantraSectionLabel}>Shiva Mantra</ThemedText>
      </View>

      <ThemedText style={styles.mantraTitle}>{MANTRA_DATA.title}</ThemedText>
      <ThemedText style={styles.mantraSubtitle}>{MANTRA_DATA.subtitle}</ThemedText>

      <View style={styles.sanskritBox}>
        <ThemedText style={styles.sanskritText}>{MANTRA_DATA.sanskrit}</ThemedText>
      </View>

      <View style={styles.transliterationBox}>
        <ThemedText style={styles.transliterationLabel}>Transliteration</ThemedText>
        <ThemedText style={styles.transliterationText}>{MANTRA_DATA.transliteration}</ThemedText>
      </View>

      <View style={styles.meaningSection}>
        <ThemedText style={styles.subSectionTitle}>Word-by-Word Meaning</ThemedText>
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

function CollapsibleList({ title, icon, items, expanded, onToggle }: CollapsibleListProps) {
  const rotateValue = useSharedValue(expanded ? 1 : 0);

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
          <ThemedText style={styles.collapsibleTitle}>{title}</ThemedText>
        </View>
        <Animated.View style={chevronStyle}>
          <Feather name="chevron-down" size={18} color={AppColors.textSecondary} />
        </Animated.View>
      </Pressable>
      {expanded ? (
        <View style={styles.collapsibleContent}>
          {items.map((item, i) => (
            <View key={i} style={styles.bulletRow}>
              <View style={styles.bullet} />
              <ThemedText style={styles.bulletText}>{item}</ThemedText>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function WisdomScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.deepBlue, AppColors.background, "#050810"]}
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
      >
        <Animated.View entering={FadeInDown.delay(50).duration(400)}>
          <ThemedText style={styles.pageTitle}>Sacred Wisdom</ThemedText>
          <ThemedText style={styles.pageSubtitle}>
            Deepen your understanding of Lord Shiva and meditation practice
          </ThemedText>
        </Animated.View>

        <MantraSection />

        <ThemedText style={styles.insightsSectionTitle}>Spiritual Insights</ThemedText>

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
            <ThemedText style={styles.emptyTitle}>More Wisdom Coming</ThemedText>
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
    borderWidth: 1,
    borderColor: AppColors.border,
    borderLeftWidth: 3,
    borderLeftColor: AppColors.saffron,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  categoryBadge: {
    backgroundColor: "rgba(255, 107, 53, 0.15)",
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.xs,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
    color: AppColors.saffron,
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
    borderColor: "rgba(255, 107, 53, 0.3)",
    overflow: "hidden",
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
    backgroundColor: "rgba(255, 107, 53, 0.08)",
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: "rgba(255, 107, 53, 0.15)",
  },
  sanskritText: {
    fontSize: 20,
    color: AppColors.saffron,
    textAlign: "center",
    lineHeight: 34,
    fontWeight: "500",
  },
  transliterationBox: {
    backgroundColor: "rgba(26, 42, 78, 0.5)",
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
    borderLeftColor: "rgba(255, 107, 53, 0.3)",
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
    backgroundColor: "rgba(255, 107, 53, 0.12)",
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
    backgroundColor: AppColors.saffron,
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
