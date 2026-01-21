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
import { WISDOM_DATA, WisdomCard as WisdomCardType } from "@/lib/wisdom-data";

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
