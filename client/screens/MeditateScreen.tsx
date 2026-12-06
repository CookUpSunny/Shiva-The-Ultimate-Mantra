import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { DivineBackdrop } from "@/components/divine/DivineBackdrop";
import { Embers } from "@/components/divine/Embers";
import { GlowButton } from "@/components/divine/GlowButton";
import { Divine, DivineFonts } from "@/constants/divine";
import { SESSION_LENGTHS, loopsFor } from "@/lib/mantra";
import { usePremium } from "@/lib/premium";
import { useImagery } from "@/lib/imagery";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

export default function MeditateScreen() {
  const insets = useSafeAreaInsets();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium } = usePremium();
  const { hero } = useImagery();
  const [minutes, setMinutes] = useState<number | null>(20);

  const play = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("ActiveMeditation", { duration: minutes });
  }, [minutes, navigation]);

  const choose = useCallback((m: number | null) => {
    Haptics.selectionAsync();
    setMinutes(m);
  }, []);

  const helper = minutes
    ? `Mantra loops ×${loopsFor(minutes)} · ends gently at ${minutes} min`
    : "Mantra loops until you end the session";

  return (
    <View style={styles.container}>
      <DivineBackdrop image={hero} reach={0.78} />
      <Embers count={14} />

      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <View style={styles.brand}>
          <ThemedText style={styles.brandOm} maxFontSizeMultiplier={1}>
            ॐ
          </ThemedText>
          <ThemedText style={styles.brandText} maxFontSizeMultiplier={1.2}>
            SHIVA
          </ThemedText>
        </View>
        <View style={styles.actions}>
          {isPremium ? (
            <View style={styles.proBadge}>
              <Feather name="award" size={12} color={Divine.gold} />
              <ThemedText style={styles.proText} maxFontSizeMultiplier={1.2}>
                PRO
              </ThemedText>
            </View>
          ) : (
            <Pressable
              onPress={() => navigation.navigate("Premium")}
              style={styles.iconBtn}
              testID="button-premium-badge"
              accessibilityLabel="Premium"
            >
              <Feather name="star" size={16} color={Divine.gold} />
            </Pressable>
          )}
          <Pressable
            onPress={() => navigation.navigate("Settings")}
            style={styles.iconBtn}
            accessibilityLabel="Settings"
          >
            <Feather name="settings" size={17} color={Divine.text} />
          </Pressable>
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <Animated.View
        entering={FadeInDown.duration(900).delay(300)}
        style={[styles.panel, { paddingBottom: tabBarHeight + 18 }]}
      >
        <LinearGradient
          colors={["transparent", "rgba(7,5,13,0.75)", "rgba(7,5,13,0.92)"]}
          locations={[0, 0.3, 1]}
          style={styles.panelShade}
          pointerEvents="none"
        />
        <ThemedText style={styles.eyebrow}>TODAY&apos;S MANTRA</ThemedText>
        <ThemedText style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
          Maha Mrityunjaya
        </ThemedText>
        <ThemedText
          style={styles.sanskrit}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          ॐ त्र्यम्बकं यजामहे
        </ThemedText>

        <GlowButton
          label="PLAY MANTRA"
          onPress={play}
          style={styles.play}
          testID="button-play-mantra"
        />

        <View style={styles.lengthHeader}>
          <ThemedText style={styles.lengthLabel}>SESSION LENGTH</ThemedText>
          <ThemedText style={styles.lengthUnit}>minutes</ThemedText>
        </View>
        <View style={styles.chips}>
          {SESSION_LENGTHS.map((s) => {
            const on = s.minutes === minutes;
            return (
              <Pressable
                key={s.label}
                onPress={() => choose(s.minutes)}
                style={[styles.chip, on && styles.chipOn]}
                testID={
                  s.minutes
                    ? `button-duration-${s.minutes}`
                    : "button-duration-free"
                }
                accessibilityLabel={
                  s.minutes ? `${s.minutes} minutes` : "No limit"
                }
                accessibilityState={{ selected: on }}
              >
                <ThemedText
                  style={[styles.chipText, on && styles.chipTextOn]}
                  maxFontSizeMultiplier={1.3}
                >
                  {s.label}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.helperRow}>
          <Feather name="repeat" size={12} color={Divine.textFaint} />
          <ThemedText style={styles.helper}>{helper}</ThemedText>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Divine.night },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8 },
  brandOm: {
    fontSize: 22,
    color: Divine.gold,
    textShadowColor: "rgba(255,170,60,0.8)",
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 0 },
  },
  brandText: {
    fontFamily: DivineFonts.display,
    fontSize: 15,
    letterSpacing: 6,
    color: Divine.text,
  },
  actions: { flexDirection: "row", alignItems: "center", gap: 10 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(7,5,13,0.45)",
    borderWidth: 1,
    borderColor: Divine.hairline,
  },
  proBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(7,5,13,0.45)",
    borderWidth: 1,
    borderColor: Divine.hairline,
  },
  proText: {
    fontSize: 11,
    fontWeight: "700",
    color: Divine.gold,
    letterSpacing: 1,
  },
  panel: { paddingHorizontal: 24, alignItems: "center" },
  panelShade: { position: "absolute", left: 0, right: 0, top: -70, bottom: 0 },
  eyebrow: {
    fontFamily: DivineFonts.bodyBold,
    fontSize: 11,
    letterSpacing: 4,
    color: Divine.gold,
  },
  title: {
    fontFamily: DivineFonts.display,
    fontSize: 32,
    color: Divine.text,
    marginTop: 6,
    textAlign: "center",
    textShadowColor: "rgba(255,170,60,0.55)",
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
  sanskrit: {
    fontSize: 16,
    color: Divine.textSoft,
    marginTop: 2,
    letterSpacing: 1,
  },
  play: { alignSelf: "stretch", marginTop: 22, marginBottom: 22 },
  lengthHeader: {
    flexDirection: "row",
    alignSelf: "stretch",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  lengthLabel: {
    fontFamily: DivineFonts.bodyBold,
    fontSize: 11,
    letterSpacing: 3,
    color: Divine.textSoft,
  },
  lengthUnit: { fontSize: 12, color: Divine.textFaint },
  chips: { flexDirection: "row", gap: 6, alignSelf: "stretch", marginTop: 10 },
  chip: {
    flex: 1,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Divine.glass,
    borderWidth: 1,
    borderColor: "rgba(255,236,200,0.16)",
  },
  chipOn: {
    backgroundColor: "rgba(242,194,107,0.2)",
    borderColor: Divine.gold,
    shadowColor: Divine.ember,
    shadowOpacity: 0.8,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  chipText: {
    fontFamily: DivineFonts.bodyBold,
    fontSize: 16,
    color: Divine.textSoft,
  },
  chipTextOn: { color: Divine.goldBright },
  helperRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    alignSelf: "stretch",
  },
  helper: { fontSize: 12.5, color: Divine.textFaint, flexShrink: 1 },
});
