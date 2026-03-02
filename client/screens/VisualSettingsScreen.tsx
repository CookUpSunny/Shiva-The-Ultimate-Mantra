import React, { useState, useCallback } from "react";
import {
  View,
  ScrollView,
  Pressable,
  Switch,
  StyleSheet,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { usePremium } from "@/lib/premium";
import { getVisualPrefs, saveVisualPrefs, VisualPrefs } from "@/lib/storage";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { ThemedText } from "@/components/ThemedText";

const VISUAL_PACKS = [
  { id: "default", name: "Sacred Gold", description: "Classic golden sanctuary", premium: false, colors: ["#D4A843", "#E8C96A", "#B8922E"] },
  { id: "cosmic", name: "Cosmic Shiva", description: "Deep space divine energy", premium: true, colors: ["#1a0a2e", "#2d1654", "#4a1a7a"] },
  { id: "himalaya", name: "Himalaya Dawn", description: "Mountain sunrise serenity", premium: true, colors: ["#FF6B35", "#F7C59F", "#EFEFD0"] },
  { id: "mandala", name: "Mandala Loop", description: "Sacred geometry patterns", premium: true, colors: ["#C41E3A", "#FF6B6B", "#FFD93D"] },
  { id: "temple", name: "Temple Atmosphere", description: "Ancient temple ambience", premium: true, colors: ["#4A2C0A", "#8B5E34", "#D4A843"] },
];

export default function VisualSettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium } = usePremium();

  const [prefs, setPrefs] = useState<VisualPrefs>({
    selectedPack: "default",
    favorites: [],
    autoRotate: false,
  });

  const loadPrefs = useCallback(async () => {
    const loaded = await getVisualPrefs();
    setPrefs(loaded);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPrefs();
    }, [loadPrefs])
  );

  const selectPack = async (packId: string, isPremiumPack: boolean) => {
    if (isPremiumPack && !isPremium) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      navigation.navigate("Premium");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated: VisualPrefs = { ...prefs, selectedPack: packId };
    setPrefs(updated);
    await saveVisualPrefs(updated);
  };

  const toggleFavorite = async (packId: string) => {
    if (!isPremium) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      navigation.navigate("Premium");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const isFav = prefs.favorites.includes(packId);
    const newFavorites = isFav
      ? prefs.favorites.filter((f) => f !== packId)
      : [...prefs.favorites, packId];
    const updated: VisualPrefs = { ...prefs, favorites: newFavorites };
    setPrefs(updated);
    await saveVisualPrefs(updated);
  };

  const toggleAutoRotate = async (value: boolean) => {
    if (!isPremium) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      navigation.navigate("Premium");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated: VisualPrefs = { ...prefs, autoRotate: value };
    setPrefs(updated);
    await saveVisualPrefs(updated);
  };

  const isSelected = (packId: string) => prefs.selectedPack === packId;
  const isFavorite = (packId: string) => prefs.favorites.includes(packId);

  return (
    <LinearGradient
      colors={[AppColors.background, "#F0D89A"]}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: headerHeight + Spacing.lg, paddingBottom: insets.bottom + Spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText type="h3" style={styles.sectionTitle}>
          Visual Packs
        </ThemedText>
        <ThemedText type="small" style={styles.sectionSubtitle}>
          Choose your meditation atmosphere
        </ThemedText>

        <View style={styles.grid}>
          {VISUAL_PACKS.map((pack) => {
            const selected = isSelected(pack.id);
            const locked = pack.premium && !isPremium;

            return (
              <Pressable
                key={pack.id}
                onPress={() => selectPack(pack.id, pack.premium)}
                style={[
                  styles.card,
                  selected ? styles.cardSelected : null,
                  locked ? styles.cardLocked : null,
                ]}
                testID={`pack-${pack.id}`}
              >
                <LinearGradient
                  colors={pack.colors as [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.colorStrip}
                />

                {selected ? (
                  <View style={styles.checkOverlay}>
                    <View style={styles.checkCircle}>
                      <Feather name="check" size={18} color="#FFFFFF" />
                    </View>
                  </View>
                ) : null}

                {locked ? (
                  <View style={styles.lockOverlay}>
                    <Feather name="lock" size={20} color={AppColors.gold} />
                  </View>
                ) : null}

                <Pressable
                  onPress={() => toggleFavorite(pack.id)}
                  style={styles.heartButton}
                  hitSlop={8}
                  testID={`fav-${pack.id}`}
                >
                  <Feather
                    name={isFavorite(pack.id) ? "heart" : "heart"}
                    size={18}
                    color={isFavorite(pack.id) ? AppColors.saffron : AppColors.textSecondary}
                  />
                </Pressable>

                <View style={styles.cardContent}>
                  <ThemedText type="h4" style={styles.packName}>
                    {pack.name}
                  </ThemedText>
                  <ThemedText type="small" style={styles.packDescription}>
                    {pack.description}
                  </ThemedText>
                  {locked ? (
                    <ThemedText type="small" style={styles.unlockLabel}>
                      Unlock in Premium
                    </ThemedText>
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.toggleRow}>
          <View style={styles.toggleInfo}>
            <ThemedText type="body" style={styles.toggleLabel}>
              Auto-Rotate Packs
            </ThemedText>
            <ThemedText type="small" style={styles.toggleDescription}>
              {isPremium ? "Cycle through favorites each session" : "Premium feature"}
            </ThemedText>
          </View>
          <Switch
            value={prefs.autoRotate}
            onValueChange={toggleAutoRotate}
            trackColor={{ false: AppColors.border, true: AppColors.saffron }}
            thumbColor={prefs.autoRotate ? AppColors.gold : "#f4f3f4"}
            testID="toggle-auto-rotate"
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
  },
  sectionTitle: {
    color: AppColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  sectionSubtitle: {
    color: AppColors.textSecondary,
    marginBottom: Spacing.xl,
  },
  grid: {
    gap: Spacing.lg,
  },
  card: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    ...Shadows.card,
  },
  cardSelected: {
    borderWidth: 2,
    borderColor: AppColors.saffron,
  },
  cardLocked: {
    borderWidth: 1.5,
    borderColor: "rgba(212, 168, 67, 0.4)",
  },
  colorStrip: {
    height: 80,
    width: "100%",
  },
  checkOverlay: {
    position: "absolute",
    top: 20,
    left: 16,
    zIndex: 2,
  },
  checkCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AppColors.saffron,
    alignItems: "center",
    justifyContent: "center",
  },
  lockOverlay: {
    position: "absolute",
    top: 24,
    left: 16,
    zIndex: 2,
  },
  heartButton: {
    position: "absolute",
    top: 24,
    right: 16,
    zIndex: 2,
  },
  cardContent: {
    padding: Spacing.lg,
  },
  packName: {
    color: AppColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  packDescription: {
    color: AppColors.textSecondary,
  },
  unlockLabel: {
    color: AppColors.gold,
    fontWeight: "600",
    marginTop: Spacing.sm,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginTop: Spacing["2xl"],
    ...Shadows.subtle,
  },
  toggleInfo: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  toggleLabel: {
    color: AppColors.textPrimary,
    fontWeight: "600",
  },
  toggleDescription: {
    color: AppColors.textSecondary,
    marginTop: Spacing.xs,
  },
});
