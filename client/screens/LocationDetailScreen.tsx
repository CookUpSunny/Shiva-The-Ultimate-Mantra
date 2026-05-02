import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  Platform,
  Share,
  ImageBackground,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { usePremium } from "@/lib/premium";
import { TEMPLES, getLocationImageSource, type LocationCategory } from "@/data/temples";
import {
  computeOpenStatus,
  distanceMiles,
  formatDistance,
  toggleFavoriteLocation,
  getFavoriteLocationIds,
  TEMPLE_ETIQUETTE,
} from "@/lib/locations";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";
import type { SacredLocationsStackParamList } from "@/navigation/SacredLocationsStackNavigator";

type DetailRoute = RouteProp<SacredLocationsStackParamList, "LocationDetail">;
type Nav = NativeStackNavigationProp<RootStackParamList & SacredLocationsStackParamList>;

const SESSION_OPTIONS = [5, 10, 15, 20, 60];

export default function LocationDetailScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const route = useRoute<DetailRoute>();
  const { isPremium } = usePremium();

  const location = TEMPLES.find((t) => t.id === route.params.id);

  const [favorite, setFavorite] = useState(false);
  const [sessionLength, setSessionLength] = useState(15);
  const [distance, setDistance] = useState<number | null>(null);

  // Defense-in-depth: redirect free users to the paywall if reached directly
  useEffect(() => {
    if (!isPremium) {
      navigation.replace("Premium");
    }
  }, [isPremium, navigation]);

  useEffect(() => {
    if (!isPremium) return;
    getFavoriteLocationIds().then((ids) => setFavorite(ids.includes(route.params.id)));
  }, [route.params.id, isPremium]);

  useEffect(() => {
    if (!isPremium) return;
    let cancelled = false;
    (async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status !== "granted" || !location) return;
        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        if (cancelled) return;
        setDistance(
          distanceMiles(
            pos.coords.latitude,
            pos.coords.longitude,
            location.latitude,
            location.longitude
          )
        );
      } catch {
        // ignore
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location, isPremium]);

  if (!isPremium) {
    return <View style={styles.container} />;
  }

  if (!location) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.notFound}>Location not found.</ThemedText>
      </View>
    );
  }

  const status = computeOpenStatus(location.hours);
  const accent = categoryAccent(location.category);

  const handleFavorite = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = await toggleFavoriteLocation(location.id);
    setFavorite(next.includes(location.id));
  }, [location.id]);

  const handleDirections = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const dest = `${location.latitude},${location.longitude}`;
    const label = encodeURIComponent(location.name);
    const url = Platform.select({
      ios: `maps://?daddr=${dest}&q=${label}`,
      android: `geo:0,0?q=${dest}(${label})`,
      default: `https://www.google.com/maps/dir/?api=1&destination=${dest}`,
    });
    if (url) Linking.openURL(url).catch(() => {});
  }, [location]);

  const handleCall = useCallback(() => {
    if (!location.phone) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(`tel:${location.phone}`).catch(() => {});
  }, [location]);

  const handleWebsite = useCallback(() => {
    if (!location.website) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Linking.openURL(location.website).catch(() => {});
  }, [location]);

  const handleShare = useCallback(async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const message = `Let's meditate together at ${location.name}\n${location.address}, ${location.city}, ${location.state} ${location.zip}${location.website ? `\n${location.website}` : ""}`;
      await Share.share({ message, title: location.name });
    } catch {
      // user cancelled
    }
  }, [location]);

  const handleStartMeditation = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("ActiveMeditation", {
      duration: sessionLength,
      locationName: location.name,
      locationId: location.id,
    });
  }, [navigation, sessionLength, location]);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FFF6E6", "#FFEACC", "#FFD8A6"]}
        style={StyleSheet.absoluteFill}
      />

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 120 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.duration(400)} style={styles.hero}>
          <ImageBackground
            source={getLocationImageSource(location)}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          >
            <LinearGradient
              colors={["rgba(0,0,0,0.05)", "rgba(0,0,0,0.55)"]}
              style={StyleSheet.absoluteFill}
            />
          </ImageBackground>
          <View style={styles.heroBottomRow}>
            <View style={[styles.heroCategoryChip, { backgroundColor: accent.fg }]}>
              <Feather name={accent.icon} size={12} color="#FFFFFF" />
              <ThemedText style={styles.heroCategoryText}>
                {location.category === "shiva"
                  ? "Shiva Temple"
                  : location.category === "hindu"
                  ? "Hindu Temple"
                  : "Meditation Center"}
              </ThemedText>
            </View>
          </View>
          <Pressable
            onPress={handleFavorite}
            style={styles.favBtn}
            testID="button-favorite-location"
          >
            <Feather
              name="heart"
              size={20}
              color={favorite ? AppColors.saffron : "rgba(255,255,255,0.95)"}
            />
          </Pressable>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100)} style={styles.headerCard}>
          <ThemedText style={styles.title}>{location.name}</ThemedText>
          <ThemedText style={styles.subtitle}>
            {location.city}, {location.state}
            {distance != null ? `  ·  ${formatDistance(distance)}` : ""}
          </ThemedText>
          {status ? (
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: status.isOpen ? "#4CAF50" : "#C76A4A" }]} />
              <ThemedText style={styles.statusLabel}>{status.label}</ThemedText>
            </View>
          ) : null}

          <View style={styles.actionRow}>
            <ActionBtn label="Directions" icon="navigation" onPress={handleDirections} />
            <ActionBtn
              label="Call"
              icon="phone"
              onPress={handleCall}
              disabled={!location.phone}
            />
            <ActionBtn
              label="Website"
              icon="globe"
              onPress={handleWebsite}
              disabled={!location.website}
            />
            <ActionBtn label="Share" icon="share-2" onPress={handleShare} />
            <ActionBtn
              label="Save"
              icon={favorite ? "heart" : "bookmark"}
              onPress={handleFavorite}
              active={favorite}
            />
          </View>
        </Animated.View>

        {location.description ? (
          <Animated.View entering={FadeInDown.delay(150)} style={styles.card}>
            <ThemedText style={styles.cardSectionLabel}>About</ThemedText>
            <ThemedText style={styles.cardBody}>{location.description}</ThemedText>
            <ThemedText style={styles.cardAddress}>
              {location.address}, {location.city}, {location.state} {location.zip}
            </ThemedText>
          </Animated.View>
        ) : null}

        {/* Meditation Guidance */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Feather name="sun" size={16} color={AppColors.saffron} />
            <ThemedText style={styles.cardHeader}>Meditation Guidance</ThemedText>
          </View>

          {location.bestTimes ? (
            <GuidanceRow icon="clock" label="Best times to visit" value={location.bestTimes} />
          ) : null}
          <GuidanceRow
            icon="alert-circle"
            label="Check temple hours before visiting"
            value="Always confirm visitor & meditation access ahead of time."
          />
          {location.intention ? (
            <GuidanceRow
              icon="heart"
              label="Suggested intention"
              value={location.intention}
            />
          ) : null}

          <ThemedText style={styles.guidanceLabel}>Suggested session length</ThemedText>
          <View style={styles.sessionRow}>
            {SESSION_OPTIONS.map((mins) => {
              const active = sessionLength === mins;
              return (
                <Pressable
                  key={mins}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setSessionLength(mins);
                  }}
                  style={[styles.sessionChip, active && styles.sessionChipActive]}
                  testID={`session-${mins}`}
                >
                  <ThemedText
                    style={[styles.sessionChipText, active && styles.sessionChipTextActive]}
                  >
                    {mins} min
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={handleStartMeditation}
            style={styles.startBtn}
            testID="button-start-meditation-here"
          >
            <LinearGradient
              colors={["#F8B347", "#E8751A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.startBtnGradient}
            >
              <Feather name="play" size={16} color="#FFFFFF" />
              <ThemedText style={styles.startBtnText}>Start Meditation Here</ThemedText>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Etiquette */}
        <Animated.View entering={FadeInDown.delay(250)} style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Feather name="shield" size={16} color="#DA291C" />
            <ThemedText style={styles.cardHeader}>Temple Etiquette</ThemedText>
          </View>
          <ThemedText style={styles.etiquetteIntro}>
            Honor sacred spaces with respect and humility.
          </ThemedText>
          {TEMPLE_ETIQUETTE.map((item) => (
            <View key={item.title} style={styles.etiquetteItem}>
              <View style={styles.etiquetteIcon}>
                <Feather name={item.icon} size={12} color="#DA291C" />
              </View>
              <View style={styles.etiquetteBody}>
                <ThemedText style={styles.etiquetteTitle}>{item.title}</ThemedText>
                <ThemedText style={styles.etiquetteText}>{item.body}</ThemedText>
              </View>
            </View>
          ))}
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function ActionBtn({
  label,
  icon,
  onPress,
  disabled,
  active,
}: {
  label: string;
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      style={[styles.actionBtn, disabled && { opacity: 0.4 }]}
      testID={`action-${label.toLowerCase()}`}
    >
      <View style={[styles.actionIcon, active && styles.actionIconActive]}>
        <Feather name={icon} size={16} color={active ? AppColors.saffron : AppColors.warmBrown} />
      </View>
      <ThemedText style={styles.actionLabel}>{label}</ThemedText>
    </Pressable>
  );
}

function GuidanceRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  value: string;
}) {
  return (
    <View style={styles.guidanceRow}>
      <View style={styles.guidanceIcon}>
        <Feather name={icon} size={12} color={AppColors.saffron} />
      </View>
      <View style={styles.guidanceBody}>
        <ThemedText style={styles.guidanceRowLabel}>{label}</ThemedText>
        <ThemedText style={styles.guidanceRowValue}>{value}</ThemedText>
      </View>
    </View>
  );
}

function categoryAccent(cat: LocationCategory) {
  switch (cat) {
    case "shiva":
      return {
        fg: "#DA291C",
        icon: "triangle" as const,
        heroBg: "#FCE0DD",
        heroGradient: ["#F8C9C3", "#E8807A"] as [string, string],
        haloBg: "rgba(218, 41, 28, 0.25)",
      };
    case "hindu":
      return {
        fg: "#E8751A",
        icon: "home" as const,
        heroBg: "#FFEACC",
        heroGradient: ["#FFD9A6", "#F0A46B"] as [string, string],
        haloBg: "rgba(232, 117, 26, 0.25)",
      };
    case "meditation":
      return {
        fg: "#B8922E",
        icon: "sun" as const,
        heroBg: "#FFF1C8",
        heroGradient: ["#FFE89C", "#E8C96A"] as [string, string],
        haloBg: "rgba(212, 168, 67, 0.3)",
      };
  }
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingBottom: Spacing["3xl"] },
  notFound: {
    marginTop: 100,
    textAlign: "center",
    color: AppColors.textSecondary,
  },
  hero: {
    height: 240,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  heroBottomRow: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xl + 16,
    flexDirection: "row",
  },
  heroCategoryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
  },
  heroCategoryText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  favBtn: {
    position: "absolute",
    top: Spacing["3xl"] + Spacing.lg,
    right: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerCard: {
    marginTop: -28,
    marginHorizontal: Spacing.lg,
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: AppColors.textPrimary,
    lineHeight: 28,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13,
    color: AppColors.textSecondary,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  statusDot: { width: 7, height: 7, borderRadius: 3.5 },
  statusLabel: { fontSize: 12, color: AppColors.warmBrown },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: Spacing.lg,
    gap: 6,
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: AppColors.surfaceGold,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  actionIconActive: {
    backgroundColor: "rgba(232, 117, 26, 0.15)",
    borderColor: AppColors.saffron,
  },
  actionLabel: {
    fontSize: 10,
    color: AppColors.warmBrown,
    fontWeight: "600",
  },

  card: {
    marginTop: Spacing.lg,
    marginHorizontal: Spacing.lg,
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    fontSize: 15,
    fontWeight: "700",
    color: AppColors.textPrimary,
    letterSpacing: 0.3,
  },
  cardSectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.5,
    color: AppColors.warmBrown,
    marginBottom: 8,
  },
  cardBody: {
    fontSize: 14,
    color: AppColors.textPrimary,
    lineHeight: 21,
  },
  cardAddress: {
    marginTop: Spacing.md,
    fontSize: 12,
    color: AppColors.textSecondary,
    lineHeight: 18,
  },

  guidanceRow: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  guidanceIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(232, 117, 26, 0.14)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  guidanceBody: { flex: 1 },
  guidanceRowLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: AppColors.warmBrown,
    marginBottom: 2,
  },
  guidanceRowValue: {
    fontSize: 13,
    color: AppColors.textPrimary,
    lineHeight: 18,
  },

  guidanceLabel: {
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
    fontSize: 12,
    fontWeight: "700",
    color: AppColors.warmBrown,
    letterSpacing: 0.5,
  },
  sessionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sessionChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: BorderRadius.full,
    backgroundColor: AppColors.surfaceGold,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  sessionChipActive: {
    backgroundColor: AppColors.saffron,
    borderColor: AppColors.saffron,
  },
  sessionChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: AppColors.warmBrown,
  },
  sessionChipTextActive: { color: "#FFFFFF" },

  startBtn: {
    marginTop: Spacing.lg,
    borderRadius: BorderRadius.full,
    overflow: "hidden",
    ...Shadows.saffronGlow,
  },
  startBtnGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: 14,
  },
  startBtnText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 0.5,
  },

  etiquetteIntro: {
    fontSize: 12,
    color: AppColors.textSecondary,
    marginBottom: Spacing.md,
    fontStyle: "italic",
  },
  etiquetteItem: {
    flexDirection: "row",
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  etiquetteIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(218, 41, 28, 0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  etiquetteBody: { flex: 1 },
  etiquetteTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: 2,
  },
  etiquetteText: {
    fontSize: 12,
    color: AppColors.textSecondary,
    lineHeight: 17,
  },
});
