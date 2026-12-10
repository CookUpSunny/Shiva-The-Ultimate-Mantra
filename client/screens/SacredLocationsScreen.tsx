import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  FlatList,
  Platform,
  Linking,
  ActivityIndicator,
  ImageBackground,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import * as Location from "expo-location";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { DivineBackdrop } from "@/components/divine/DivineBackdrop";
import { Embers } from "@/components/divine/Embers";
import { GlowButton } from "@/components/divine/GlowButton";
import { Divine, DivineArt, DivineFonts } from "@/constants/divine";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { usePremium } from "@/lib/premium";
import {
  TEMPLES,
  CATEGORY_LABELS,
  getLocationImageSource,
  type SacredLocation,
  type LocationCategory,
} from "@/data/temples";
import {
  distanceMiles,
  formatDistance,
  computeOpenStatus,
  searchLocations,
  getFavoriteLocationIds,
} from "@/lib/locations";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";
import type { SacredLocationsStackParamList } from "@/navigation/SacredLocationsStackNavigator";
// Map module is platform-resolved (MapModule.web.ts stubs out on web)
import {
  MapView,
  Marker,
  PROVIDER_DEFAULT,
  isMapAvailable,
} from "../lib/MapModule";

const TEMPLE_HALL = DivineArt.templeHall;

type FilterKey = "all" | LocationCategory | "favorites";
const FILTERS: FilterKey[] = [
  "all",
  "shiva",
  "hindu",
  "meditation",
  "favorites",
];

type ViewMode = "list" | "map";

type SacredNav = NativeStackNavigationProp<
  SacredLocationsStackParamList,
  "SacredLocations"
>;
type RootNav = NativeStackNavigationProp<RootStackParamList>;

export default function SacredLocationsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<SacredNav & RootNav>();
  const { isPremium } = usePremium();

  const [filter, setFilter] = useState<FilterKey>("all");
  const [view, setView] = useState<ViewMode>("list");
  const [search, setSearch] = useState("");
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lon: number;
  } | null>(null);
  const [locationStatus, setLocationStatus] = useState<
    "idle" | "requesting" | "granted" | "denied"
  >("idle");
  const [favorites, setFavorites] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      getFavoriteLocationIds().then(setFavorites);
    }, []),
  );

  const requestLocation = useCallback(async () => {
    try {
      setLocationStatus("requesting");
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocationStatus("denied");
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setUserCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude });
      setLocationStatus("granted");
    } catch {
      setLocationStatus("denied");
    }
  }, []);

  useEffect(() => {
    if (isPremium) requestLocation();
  }, [isPremium, requestLocation]);

  const enriched = useMemo(() => {
    return TEMPLES.map((loc) => {
      const distance = userCoords
        ? distanceMiles(
            userCoords.lat,
            userCoords.lon,
            loc.latitude,
            loc.longitude,
          )
        : null;
      return { ...loc, distance };
    });
  }, [userCoords]);

  const filtered = useMemo(() => {
    let list = enriched;
    if (filter === "favorites") {
      list = list.filter((l) => favorites.includes(l.id));
    } else if (filter !== "all") {
      list = list.filter((l) => l.category === filter);
    }
    list = searchLocations(list, search);
    return [...list].sort((a, b) => {
      if (a.distance == null && b.distance == null)
        return a.name.localeCompare(b.name);
      if (a.distance == null) return 1;
      if (b.distance == null) return -1;
      return a.distance - b.distance;
    });
  }, [enriched, filter, search, favorites]);

  if (!isPremium) {
    return (
      <LockedPreview
        onUnlock={() => navigation.navigate("Premium")}
        headerHeight={headerHeight}
        tabBarHeight={tabBarHeight}
      />
    );
  }

  const initialRegion = userCoords
    ? {
        latitude: userCoords.lat,
        longitude: userCoords.lon,
        latitudeDelta: 4,
        longitudeDelta: 4,
      }
    : {
        latitude: 39.5,
        longitude: -98.35,
        latitudeDelta: 35,
        longitudeDelta: 50,
      };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#FFF6E6", "#FFEACC", "#FFD8A6"]}
        style={StyleSheet.absoluteFill}
      />

      <View
        style={[styles.headerArea, { paddingTop: headerHeight + Spacing.sm }]}
      >
        <View style={styles.searchRow}>
          <Feather name="search" size={16} color={AppColors.textSecondary} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name, city, state, or ZIP"
            placeholderTextColor={AppColors.textSecondary}
            style={styles.searchInput}
            returnKeyType="search"
            testID="input-sacred-search"
          />
          {search.length > 0 ? (
            <Pressable onPress={() => setSearch("")} hitSlop={10}>
              <Feather
                name="x-circle"
                size={16}
                color={AppColors.textSecondary}
              />
            </Pressable>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {FILTERS.map((key) => {
            const active = filter === key;
            return (
              <Pressable
                key={key}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setFilter(key);
                }}
                style={[styles.chip, active && styles.chipActive]}
                testID={`filter-${key}`}
              >
                <ThemedText
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {CATEGORY_LABELS[key]}
                </ThemedText>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.toolbar}>
          <ToolbarToggle
            active={view === "list"}
            label="List"
            icon="list"
            onPress={() => setView("list")}
          />
          <ToolbarToggle
            active={view === "map"}
            label="Map"
            icon="map"
            onPress={() => setView("map")}
          />
          <View style={styles.toolbarSpacer} />
          <Pressable
            onPress={requestLocation}
            style={styles.locateBtn}
            testID="button-use-location"
          >
            {locationStatus === "requesting" ? (
              <ActivityIndicator size="small" color={AppColors.saffron} />
            ) : (
              <Feather
                name={
                  locationStatus === "granted" ? "navigation-2" : "navigation"
                }
                size={16}
                color={
                  locationStatus === "granted"
                    ? AppColors.saffron
                    : AppColors.textSecondary
                }
              />
            )}
          </Pressable>
        </View>

        {locationStatus === "denied" ? (
          <View style={styles.locationHint}>
            <Feather name="info" size={12} color={AppColors.warmBrown} />
            <ThemedText style={styles.locationHintText}>
              Enable location in Settings to see distances and nearby pins.
            </ThemedText>
          </View>
        ) : null}
      </View>

      {view === "map" ? (
        <MapPanel
          locations={filtered}
          initialRegion={initialRegion}
          tabBarHeight={tabBarHeight}
          onPickLocation={(loc) =>
            navigation.navigate("LocationDetail", { id: loc.id })
          }
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: tabBarHeight + Spacing["3xl"] },
          ]}
          renderItem={({ item, index }) => (
            <LocationCard
              location={item}
              isFavorite={favorites.includes(item.id)}
              onPress={() =>
                navigation.navigate("LocationDetail", { id: item.id })
              }
              index={index}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Feather name="compass" size={48} color={AppColors.border} />
              <ThemedText style={styles.emptyTitle}>
                {filter === "favorites"
                  ? "No favorites yet"
                  : "No locations found"}
              </ThemedText>
              <ThemedText style={styles.emptyBody}>
                {filter === "favorites"
                  ? "Tap the heart on any sacred place to save it here."
                  : "Try a different search or filter."}
              </ThemedText>
            </View>
          }
        />
      )}
    </View>
  );
}

function ToolbarToggle({
  active,
  label,
  icon,
  onPress,
}: {
  active: boolean;
  label: string;
  icon: keyof typeof Feather.glyphMap;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.toolbarBtn, active && styles.toolbarBtnActive]}
      testID={`view-${label.toLowerCase()}`}
    >
      <Feather
        name={icon}
        size={14}
        color={active ? "#FFFFFF" : AppColors.warmBrown}
      />
      <ThemedText
        style={[styles.toolbarBtnText, active && styles.toolbarBtnTextActive]}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

function LocationCard({
  location,
  isFavorite,
  onPress,
  index,
}: {
  location: SacredLocation & { distance: number | null };
  isFavorite: boolean;
  onPress: () => void;
  index: number;
}) {
  const status = computeOpenStatus(location.hours);
  const accent = categoryAccent(location.category);

  return (
    <Animated.View entering={FadeInDown.delay(index * 50).duration(350)}>
      <Pressable
        onPress={onPress}
        style={styles.card}
        testID={`card-location-${location.id}`}
      >
        <ImageBackground
          source={getLocationImageSource(location)}
          style={styles.cardThumb}
          imageStyle={styles.cardThumbImage}
          resizeMode="cover"
        >
          <View
            style={[
              styles.cardThumbOverlay,
              { backgroundColor: accent.fg + "55" },
            ]}
          >
            <Feather name={accent.icon} size={16} color="#FFFFFF" />
          </View>
        </ImageBackground>
        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            <ThemedText style={styles.cardName} numberOfLines={1}>
              {location.name}
            </ThemedText>
            {isFavorite ? (
              <Feather name="heart" size={16} color={AppColors.saffron} />
            ) : null}
          </View>
          <ThemedText style={styles.cardLocation} numberOfLines={1}>
            {location.city}, {location.state}
            {location.distance != null
              ? `  ·  ${formatDistance(location.distance)}`
              : ""}
          </ThemedText>
          {status ? (
            <View style={styles.cardStatusRow}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: status.isOpen ? "#4CAF50" : "#C76A4A" },
                ]}
              />
              <ThemedText style={styles.cardStatus} numberOfLines={1}>
                {status.label}
              </ThemedText>
            </View>
          ) : null}
        </View>
        <Feather
          name="chevron-right"
          size={18}
          color={AppColors.textSecondary}
        />
      </Pressable>
    </Animated.View>
  );
}

function MapPanel({
  locations,
  initialRegion,
  tabBarHeight,
  onPickLocation,
}: {
  locations: (SacredLocation & { distance: number | null })[];
  initialRegion: any;
  tabBarHeight: number;
  onPickLocation: (loc: SacredLocation) => void;
}) {
  if (!isMapAvailable || !MapView) {
    return (
      <View
        style={[
          styles.mapFallback,
          { paddingBottom: tabBarHeight + Spacing.xl },
        ]}
      >
        <Feather name="map" size={48} color={AppColors.gold} />
        <ThemedText style={styles.mapFallbackTitle}>
          Map view requires a device
        </ThemedText>
        <ThemedText style={styles.mapFallbackBody}>
          Open the app on iOS or Android in Expo Go to view the sacred map.
        </ThemedText>
      </View>
    );
  }

  return (
    <View style={[styles.mapWrap, { marginBottom: tabBarHeight }]}>
      <MapView
        style={StyleSheet.absoluteFill}
        provider={PROVIDER_DEFAULT}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {locations.map((loc) => (
          <Marker
            key={loc.id}
            coordinate={{ latitude: loc.latitude, longitude: loc.longitude }}
            title={loc.name}
            description={`${loc.city}, ${loc.state}`}
            pinColor={categoryAccent(loc.category).pin}
            onCalloutPress={() => onPickLocation(loc)}
            onPress={() => {
              if (Platform.OS === "android") onPickLocation(loc);
            }}
          />
        ))}
      </MapView>
    </View>
  );
}

function LockedPreview({
  onUnlock,
  headerHeight,
  tabBarHeight,
}: {
  onUnlock: () => void;
  headerHeight: number;
  tabBarHeight: number;
}) {
  const { height } = useWindowDimensions();
  return (
    <View style={[styles.container, { backgroundColor: Divine.night }]}>
      <DivineBackdrop image={TEMPLE_HALL} reach={0.7} />
      <Embers count={10} />
      <ScrollView
        contentContainerStyle={[
          styles.lockedScroll,
          {
            paddingTop: headerHeight + height * 0.36,
            paddingBottom: tabBarHeight + Spacing["2xl"],
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          entering={FadeIn.duration(600)}
          style={styles.lockedHero}
        >
          <View style={styles.lockedBadge}>
            <Feather name="lock" size={12} color={Divine.gold} />
            <ThemedText style={styles.lockedKicker}>PREMIUM</ThemedText>
          </View>
          <ThemedText style={styles.lockedTitle}>Temple Mode</ThemedText>
          <ThemedText style={styles.lockedSubtitle}>
            SACRED LOCATIONS
          </ThemedText>
          <ThemedText style={styles.lockedBody}>
            Discover sacred places. Meditate with intention. Honor the
            tradition.
          </ThemedText>
        </Animated.View>

        <View style={styles.lockedFeatureCard}>
          <ThemedText style={styles.lockedFeatureTitle}>
            WHAT YOU&apos;LL UNLOCK
          </ThemedText>
          <FeatureRow
            icon="map-pin"
            text="Find Hindu temples & meditation centers near you"
          />
          <FeatureRow
            icon="map"
            text="Beautiful map view with sacred location pins"
          />
          <FeatureRow
            icon="filter"
            text="Filter by Shiva temples, meditation centers, favorites"
          />
          <FeatureRow icon="heart" text="Save your favorite sacred places" />
          <FeatureRow
            icon="book-open"
            text="Meditation guidance & temple etiquette"
          />
          <FeatureRow
            icon="share-2"
            text="Share sacred places with loved ones"
          />
        </View>

        <GlowButton
          label="UNLOCK TEMPLE MODE"
          icon="star"
          onPress={onUnlock}
          style={styles.unlockBtn}
          testID="button-unlock-premium"
        />

        <ThemedText style={styles.lockedFooter}>
          Discover temples, meditation centers, and sacred spaces near you.
        </ThemedText>
      </ScrollView>
    </View>
  );
}

function FeatureRow({
  icon,
  text,
}: {
  icon: keyof typeof Feather.glyphMap;
  text: string;
}) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIconWrap}>
        <Feather name={icon} size={14} color={Divine.gold} />
      </View>
      <ThemedText style={styles.featureText}>{text}</ThemedText>
    </View>
  );
}

function categoryAccent(cat: LocationCategory) {
  switch (cat) {
    case "shiva":
      return {
        bg: "rgba(218, 41, 28, 0.12)",
        fg: "#DA291C",
        pin: "#DA291C",
        icon: "triangle" as const,
      };
    case "hindu":
      return {
        bg: "rgba(232, 117, 26, 0.14)",
        fg: "#E8751A",
        pin: "#E8751A",
        icon: "home" as const,
      };
    case "meditation":
      return {
        bg: "rgba(212, 168, 67, 0.15)",
        fg: "#B8922E",
        pin: "#D4A843",
        icon: "sun" as const,
      };
  }
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerArea: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.xl,
    paddingHorizontal: Spacing.lg,
    height: 44,
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: AppColors.textPrimary,
  },
  chipsRow: {
    gap: Spacing.sm,
    paddingTop: Spacing.md,
    paddingBottom: 4,
    paddingHorizontal: 2,
  },
  chip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
    borderRadius: BorderRadius.xl,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  chipActive: {
    backgroundColor: "#DA291C",
    borderColor: "#DA291C",
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: AppColors.warmBrown,
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.md,
    gap: Spacing.sm,
  },
  toolbarBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  toolbarBtnActive: {
    backgroundColor: AppColors.saffron,
    borderColor: AppColors.saffron,
  },
  toolbarBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: AppColors.warmBrown,
  },
  toolbarBtnTextActive: { color: "#FFFFFF" },
  toolbarSpacer: { flex: 1 },
  locateBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: AppColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  locationHint: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: Spacing.sm,
    paddingHorizontal: 4,
  },
  locationHintText: {
    fontSize: 11,
    color: AppColors.warmBrown,
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  cardThumb: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.md,
    overflow: "hidden",
    alignItems: "flex-end",
    justifyContent: "flex-start",
  },
  cardThumbImage: {
    borderRadius: BorderRadius.md,
  },
  cardThumbOverlay: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    margin: 4,
  },
  cardBody: { flex: 1 },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  cardName: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: AppColors.textPrimary,
  },
  cardLocation: {
    marginTop: 2,
    fontSize: 12,
    color: AppColors.textSecondary,
  },
  cardStatusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 6,
  },
  statusDot: { width: 6, height: 6, borderRadius: 3 },
  cardStatus: {
    fontSize: 11,
    color: AppColors.warmBrown,
    flex: 1,
  },
  empty: {
    alignItems: "center",
    paddingTop: 60,
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: AppColors.textPrimary,
  },
  emptyBody: {
    fontSize: 13,
    color: AppColors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  mapWrap: {
    flex: 1,
    marginTop: Spacing.sm,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    overflow: "hidden",
  },
  mapFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing["2xl"],
    gap: Spacing.md,
  },
  mapFallbackTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  mapFallbackBody: {
    fontSize: 13,
    color: AppColors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  // Locked preview
  lockedScroll: {
    paddingHorizontal: Spacing.xl,
    alignItems: "stretch",
  },
  lockedHero: {
    alignItems: "center",
    marginBottom: Spacing.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(7,5,13,0.62)",
    borderWidth: 1,
    borderColor: Divine.hairline,
  },
  lockedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(7,5,13,0.6)",
    borderWidth: 1,
    borderColor: Divine.hairline,
  },
  lockedKicker: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 2.5,
    color: Divine.gold,
  },
  lockedTitle: {
    fontFamily: DivineFonts.display,
    fontSize: 36,
    color: Divine.text,
    marginTop: 12,
    textAlign: "center",
    textShadowColor: "rgba(255,170,60,0.55)",
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
  lockedSubtitle: {
    fontFamily: DivineFonts.displayRegular,
    fontSize: 13,
    letterSpacing: 5,
    color: Divine.gold,
    marginTop: 4,
  },
  lockedBody: {
    marginTop: Spacing.md,
    fontSize: 15,
    color: Divine.textSoft,
    textAlign: "center",
    paddingHorizontal: Spacing.sm,
  },
  lockedFeatureCard: {
    backgroundColor: "rgba(14,10,24,0.78)",
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Divine.hairline,
    gap: Spacing.md,
  },
  lockedFeatureTitle: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 3,
    color: Divine.gold,
    marginBottom: Spacing.xs,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  featureIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(242,194,107,0.12)",
    borderWidth: 1,
    borderColor: Divine.hairline,
    alignItems: "center",
    justifyContent: "center",
  },
  featureText: {
    flex: 1,
    fontSize: 14,
    color: Divine.text,
  },
  unlockBtn: {
    marginTop: Spacing["2xl"],
  },
  lockedFooter: {
    marginTop: Spacing.lg,
    fontSize: 12,
    color: Divine.textFaint,
    textAlign: "center",
    paddingHorizontal: Spacing.lg,
  },
});
