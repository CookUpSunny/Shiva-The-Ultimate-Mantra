import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  Dimensions,
  Modal,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as MediaLibrary from "expo-media-library";
import * as FileSystem from "expo-file-system";
import * as Haptics from "expo-haptics";

import { BlurView } from "expo-blur";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { usePremium } from "@/lib/premium";
import { useTheme } from "@/lib/theme-context";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SW } = Dimensions.get("window");
const CARD_SIZE = (SW - Spacing.lg * 2 - Spacing.md) / 2;

const GALLERY_IMAGES = [
  { id: "1", source: require("../assets/shiva-bg-01.png"), title: "Cosmic Shiva", filename: "shiva-cosmic.jpg" },
  { id: "2", source: require("../assets/shiva-bg-03.png"), title: "Divine Light", filename: "shiva-light.jpg" },
  { id: "3", source: require("../assets/shiva-bg-05.png"), title: "Sacred Fire", filename: "shiva-fire.jpg" },
  { id: "4", source: require("../assets/shiva-bg-08.png"), title: "Third Eye", filename: "shiva-thirdeye.jpg" },
  { id: "5", source: require("../assets/shiva-bg-11.png"), title: "Eternal Peace", filename: "shiva-peace.jpg" },
];

type GalleryItem = typeof GALLERY_IMAGES[0];

export default function GalleryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium } = usePremium();
  const { colors } = useTheme();

  const [preview, setPreview] = useState<GalleryItem | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState<Set<string>>(new Set());

  const handleDownload = useCallback(async (item: GalleryItem) => {
    if (!isPremium) {
      navigation.navigate("Premium");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setDownloading(item.id);
    try {
      if (Platform.OS === "web") {
        setDownloaded(prev => new Set([...prev, item.id]));
        return;
      }
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission required", "Allow photo library access to save images.");
        return;
      }
      const asset = await MediaLibrary.createAssetFromImage(
        Image.resolveAssetSource(item.source).uri
      );
      await MediaLibrary.createAlbumAsync("Shiva Meditation", asset, false);
      setDownloaded(prev => new Set([...prev, item.id]));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      try {
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status === "granted") {
          const localUri = `${FileSystem.cacheDirectory}${item.filename}`;
          const asset = await MediaLibrary.createAssetFromImage(localUri);
          await MediaLibrary.createAlbumAsync("Shiva Meditation", asset, false);
          setDownloaded(prev => new Set([...prev, item.id]));
        }
      } catch {
        Alert.alert("Download failed", "Unable to save image. Please try again.");
      }
    } finally {
      setDownloading(null);
    }
  }, [isPremium, navigation]);

  const handleCardPress = (item: GalleryItem) => {
    if (!isPremium) {
      navigation.navigate("Premium");
      return;
    }
    setPreview(item);
  };

  const renderItem = ({ item, index }: { item: GalleryItem; index: number }) => {
    const isDone = downloaded.has(item.id);
    const isLoading = downloading === item.id;
    return (
      <Animated.View entering={FadeInDown.delay(index * 80).duration(400)}>
        <Pressable
          onPress={() => handleCardPress(item)}
          testID={`gallery-image-${item.id}`}
          style={styles.card}
        >
          <Image
            source={item.source}
            style={[styles.cardImage, !isPremium ? styles.cardImageBlurred : null]}
            contentFit="cover"
            transition={300}
          />
          {!isPremium ? (
            <View style={styles.lockedOverlay}>
              <View style={styles.lockedIconBubble}>
                <Feather name="lock" size={22} color="#FFD580" />
              </View>
              <ThemedText style={styles.lockedText}>Premium</ThemedText>
            </View>
          ) : null}
          <View style={styles.cardOverlay}>
            <ThemedText style={styles.cardTitle}>{item.title}</ThemedText>
            {isPremium ? (
              <Pressable
                onPress={() => handleDownload(item)}
                testID={`download-image-${item.id}`}
                style={[styles.downloadBtn, isDone ? styles.downloadBtnDone : null]}
                hitSlop={8}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : isDone ? (
                  <Feather name="check" size={16} color="#22c55e" />
                ) : (
                  <Feather name="download" size={16} color="#FFFFFF" />
                )}
              </Pressable>
            ) : null}
          </View>
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {!isPremium ? (
        <Animated.View entering={FadeInDown.duration(400)} style={styles.lockBanner}>
          <Feather name="lock" size={16} color="#FFD580" />
          <ThemedText style={styles.lockText}>Premium — unlock to download images</ThemedText>
          <Pressable onPress={() => navigation.navigate("Premium")} style={styles.lockCta}>
            <ThemedText style={styles.lockCtaText}>Unlock</ThemedText>
          </Pressable>
        </Animated.View>
      ) : null}

      <FlatList
        data={GALLERY_IMAGES}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.list,
          {
            paddingTop: headerHeight + Spacing.md + (!isPremium ? 60 : 0),
            paddingBottom: tabBarHeight + Spacing["3xl"],
          },
        ]}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating liquid glass back button */}
      <View style={[styles.backRow, { bottom: tabBarHeight + Spacing.lg }]} pointerEvents="box-none">
        <Pressable
          onPress={() => navigation.goBack()}
          style={styles.backBubble}
          testID="button-gallery-back"
          hitSlop={12}
        >
          <BlurView intensity={60} tint="light" style={styles.backBlur}>
            <View style={styles.backInner}>
              <Feather name="chevron-left" size={20} color={AppColors.warmBrown} />
              <ThemedText style={styles.backLabel}>Back</ThemedText>
            </View>
          </BlurView>
        </Pressable>
      </View>

      {/* Full-screen preview */}
      <Modal
        visible={preview !== null}
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setPreview(null)}
      >
        <View style={styles.previewModal}>
          {preview ? (
            <>
              <Image
                source={preview.source}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              <View style={[styles.previewHeader, { paddingTop: insets.top + 8 }]}>
                <Pressable onPress={() => setPreview(null)} style={styles.previewClose}>
                  <Feather name="x" size={22} color="#FFFFFF" />
                </Pressable>
                <ThemedText style={styles.previewTitle}>{preview.title}</ThemedText>
                <Pressable
                  onPress={() => handleDownload(preview)}
                  style={styles.previewDownload}
                >
                  {downloading === preview.id ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : downloaded.has(preview.id) ? (
                    <Feather name="check-circle" size={22} color="#22c55e" />
                  ) : (
                    <Feather name="download" size={22} color="#FFFFFF" />
                  )}
                </Pressable>
              </View>
            </>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  lockBanner: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: "rgba(255,213,128,0.12)",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,213,128,0.2)",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  lockText: { flex: 1, fontSize: 13, color: "#FFD580" },
  lockCta: {
    backgroundColor: "rgba(255,213,128,0.2)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  lockCtaText: { fontSize: 12, fontWeight: "700", color: "#FFD580" },
  backRow: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
  },
  backBubble: {
    borderRadius: 30,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.55)",
    ...Shadows.medium,
    shadowColor: "rgba(212, 168, 67, 0.3)",
  },
  backBlur: { borderRadius: 30 },
  backInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 11,
    paddingHorizontal: Spacing.lg,
  },
  backLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: AppColors.warmBrown,
  },
  list: { paddingHorizontal: Spacing.lg },
  row: { gap: Spacing.md, marginBottom: Spacing.md },
  card: {
    width: CARD_SIZE,
    height: CARD_SIZE * 1.35,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    ...Shadows.subtle,
  },
  cardImage: { width: "100%", height: "100%" },
  cardImageBlurred: {
    opacity: 0.18,
  },
  lockedOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    zIndex: 2,
  },
  lockedIconBubble: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderWidth: 1.5,
    borderColor: "rgba(255,213,128,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },
  lockedText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFD580",
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  cardOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0,0,0,0.55)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#FFFFFF",
    flex: 1,
    marginRight: 4,
  },
  downloadBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  downloadBtnDone: {
    backgroundColor: "rgba(34,197,94,0.15)",
    borderColor: "#22c55e",
  },
  previewModal: {
    flex: 1,
    backgroundColor: "#000",
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  previewClose: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  previewTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  previewDownload: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
});
