import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  Switch,
  Pressable,
  Platform,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { getSettings, saveSettings, AppSettings } from "@/lib/storage";
import { usePremium } from "@/lib/premium";
import { useTheme } from "@/lib/theme-context";
import { useImagery } from "@/lib/imagery";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";
import { GlassBackdrop } from "@/components/divine/Glass";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium } = usePremium();
  const { isDark, colors, toggleTheme } = useTheme();
  const imagery = useImagery();

  const [settings, setSettings] = useState<AppSettings>({
    dailyReminderEnabled: false,
    reminderTime: "08:00",
    audioVolume: 0.8,
    sacredMode: false,
  });
  const [notificationPermission, setNotificationPermission] =
    useState<string>("undetermined");

  useEffect(() => {
    loadSettings();
    checkNotificationPermission();
  }, []);

  const loadSettings = async () => {
    const savedSettings = await getSettings();
    setSettings(savedSettings);
  };

  const checkNotificationPermission = async () => {
    const { status } = await Notifications.getPermissionsAsync();
    setNotificationPermission(status);
  };

  const handleReminderToggle = useCallback(
    async (value: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      if (value) {
        const { status } = await Notifications.requestPermissionsAsync();
        setNotificationPermission(status);

        if (status !== "granted") {
          if (Platform.OS !== "web") {
            try {
              await Linking.openSettings();
            } catch (error) {
              console.log("Could not open settings");
            }
          }
          return;
        }
      }

      const newSettings = { ...settings, dailyReminderEnabled: value };
      setSettings(newSettings);
      await saveSettings(newSettings);

      if (value) {
        await scheduleDailyReminder(settings.reminderTime);
      } else {
        await Notifications.cancelAllScheduledNotificationsAsync();
      }
    },
    [settings],
  );

  const handleVolumeChange = useCallback(
    async (value: number) => {
      const newSettings = { ...settings, audioVolume: value };
      setSettings(newSettings);
      await saveSettings(newSettings);
    },
    [settings],
  );

  const handleSacredModeToggle = useCallback(
    async (value: boolean) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (!isPremium) {
        navigation.navigate("Premium");
        return;
      }
      const newSettings = { ...settings, sacredMode: value };
      setSettings(newSettings);
      await saveSettings(newSettings);
    },
    [settings, isPremium, navigation],
  );

  const handleThemeToggle = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleTheme();
  }, [toggleTheme]);

  const scheduleDailyReminder = async (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);

    await Notifications.cancelAllScheduledNotificationsAsync();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Time for Meditation",
        body: "Om Namah Shivaya - Take a moment to connect with your inner peace.",
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: hours,
        minute: minutes,
      },
    });
  };

  const sectionTitleColor = { color: colors.sectionLabel };
  const labelColor = { color: colors.textPrimary };
  const descColor = { color: colors.textSecondary };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={colors.backgroundGradient}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <KeyboardAwareScrollViewCompat
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: insets.bottom + Spacing["3xl"],
          },
        ]}
      >
        {/* Appearance */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, sectionTitleColor]}>
            Appearance
          </ThemedText>

          <View style={styles.settingRow}>
            <GlassBackdrop of={styles.settingRow} />
            <View style={styles.settingInfo}>
              <View
                style={[
                  styles.settingIconContainer,
                  {
                    backgroundColor: isDark
                      ? "rgba(123,95,255,0.15)"
                      : "rgba(123,95,255,0.1)",
                  },
                ]}
              >
                <Feather
                  name={isDark ? "moon" : "sun"}
                  size={20}
                  color={isDark ? "#C4B0FF" : "#7B5FFF"}
                />
              </View>
              <View style={styles.settingText}>
                <ThemedText style={[styles.settingLabel, labelColor]}>
                  {isDark ? "Dark Mode" : "Light Mode"}
                </ThemedText>
                <ThemedText style={[styles.settingDescription, descColor]}>
                  {isDark
                    ? "Currently using dark theme"
                    : "Currently using light theme"}
                </ThemedText>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleThemeToggle}
              trackColor={{
                false: "rgba(123,95,255,0.2)",
                true: "rgba(123,95,255,0.5)",
              }}
              thumbColor={isDark ? "#C4B0FF" : "#f4f3f4"}
              ios_backgroundColor="rgba(123,95,255,0.2)"
              testID="toggle-dark-mode"
            />
          </View>
        </View>

        {/* Imagery */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, sectionTitleColor]}>
            Imagery
          </ThemedText>
          <View
            style={[
              styles.settingRow,
              {
                backgroundColor: colors.surface,
                flexDirection: "column",
                alignItems: "stretch",
                gap: Spacing.md,
              },
            ]}
          >
            <View style={styles.settingInfo}>
              <View
                style={[
                  styles.settingIconContainer,
                  { backgroundColor: "rgba(242,194,107,0.15)" },
                ]}
              >
                <Feather name="image" size={20} color={AppColors.gold} />
              </View>
              <View style={styles.settingText}>
                <ThemedText style={[styles.settingLabel, labelColor]}>
                  Shiva imagery
                </ThemedText>
                <ThemedText style={[styles.settingDescription, descColor]}>
                  Classic art, or Shiva as people of today
                </ThemedText>
              </View>
            </View>
            <View style={styles.segment}>
              {(["classic", "modern"] as const).map((opt) => {
                const on = imagery.style === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => {
                      Haptics.selectionAsync();
                      imagery.setStyle(opt);
                    }}
                    style={[styles.segmentItem, on && styles.segmentItemOn]}
                    testID={`button-imagery-${opt}`}
                    accessibilityState={{ selected: on }}
                  >
                    <ThemedText
                      style={[
                        styles.segmentText,
                        on ? styles.segmentTextOn : descColor,
                      ]}
                    >
                      {opt === "classic" ? "Classic" : "Modern day"}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Notifications */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, sectionTitleColor]}>
            Notifications
          </ThemedText>

          <View style={styles.settingRow}>
            <GlassBackdrop of={styles.settingRow} />
            <View style={styles.settingInfo}>
              <View style={styles.settingIconContainer}>
                <Feather name="bell" size={20} color={AppColors.saffron} />
              </View>
              <View style={styles.settingText}>
                <ThemedText style={[styles.settingLabel, labelColor]}>
                  Daily Reminder
                </ThemedText>
                <ThemedText style={[styles.settingDescription, descColor]}>
                  Get a gentle reminder to meditate
                </ThemedText>
              </View>
            </View>
            <Switch
              value={settings.dailyReminderEnabled}
              onValueChange={handleReminderToggle}
              trackColor={{
                false: "rgba(212, 168, 67, 0.2)",
                true: "rgba(232, 117, 26, 0.4)",
              }}
              thumbColor={
                settings.dailyReminderEnabled ? AppColors.saffron : "#ccc"
              }
              ios_backgroundColor="rgba(212, 168, 67, 0.2)"
            />
          </View>

          {settings.dailyReminderEnabled ? (
            <View style={styles.timePickerContainer}>
              <Feather name="clock" size={18} color={colors.textSecondary} />
              <ThemedText style={[styles.timeText, descColor]}>
                Reminder at {settings.reminderTime}
              </ThemedText>
            </View>
          ) : null}
        </View>

        {/* Audio */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, sectionTitleColor]}>
            Audio
          </ThemedText>

          <View style={styles.settingRowVertical}>
            <GlassBackdrop of={styles.settingRowVertical} />
            <View style={styles.settingInfo}>
              <View style={styles.settingIconContainer}>
                <Feather name="volume-2" size={20} color={AppColors.saffron} />
              </View>
              <View style={styles.settingText}>
                <ThemedText style={[styles.settingLabel, labelColor]}>
                  Mantra Volume
                </ThemedText>
                <ThemedText style={[styles.settingDescription, descColor]}>
                  {Math.round(settings.audioVolume * 100)}%
                </ThemedText>
              </View>
            </View>
            <Slider
              style={styles.slider}
              value={settings.audioVolume}
              onSlidingComplete={handleVolumeChange}
              minimumValue={0}
              maximumValue={1}
              minimumTrackTintColor={AppColors.saffron}
              maximumTrackTintColor="rgba(212, 168, 67, 0.2)"
              thumbTintColor={AppColors.saffron}
            />
          </View>
        </View>

        {/* Meditation */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, sectionTitleColor]}>
            Meditation
          </ThemedText>

          <View style={styles.settingRow}>
            <GlassBackdrop of={styles.settingRow} />
            <View style={styles.settingInfo}>
              <View
                style={[
                  styles.settingIconContainer,
                  { backgroundColor: "rgba(212, 168, 67, 0.15)" },
                ]}
              >
                <Feather name="sun" size={20} color={AppColors.gold} />
              </View>
              <View style={styles.settingText}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
                >
                  <ThemedText style={[styles.settingLabel, labelColor]}>
                    Sacred Mode
                  </ThemedText>
                  {isPremium ? null : (
                    <View style={styles.premiumBadge}>
                      <Feather name="lock" size={10} color={AppColors.gold} />
                      <ThemedText style={styles.premiumBadgeText}>
                        PRO
                      </ThemedText>
                    </View>
                  )}
                </View>
                <ThemedText style={[styles.settingDescription, descColor]}>
                  Minimal distraction-free meditation
                </ThemedText>
              </View>
            </View>
            <Switch
              value={isPremium ? settings.sacredMode || false : false}
              onValueChange={handleSacredModeToggle}
              trackColor={{
                false: "rgba(212, 168, 67, 0.2)",
                true: "rgba(212, 168, 67, 0.5)",
              }}
              thumbColor={
                isPremium && settings.sacredMode ? AppColors.gold : "#ccc"
              }
              ios_backgroundColor="rgba(212, 168, 67, 0.2)"
            />
          </View>
        </View>

        {isPremium ? null : (
          <View style={styles.section}>
            <Pressable
              style={[
                styles.goPremiumCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
              onPress={() => navigation.navigate("Premium")}
              testID="button-go-premium"
            >
              <LinearGradient
                colors={["rgba(212, 168, 67, 0.1)", "rgba(232, 117, 26, 0.08)"]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <View style={styles.goPremiumContent}>
                <View
                  style={[
                    styles.settingIconContainer,
                    { backgroundColor: "rgba(212, 168, 67, 0.2)" },
                  ]}
                >
                  <Feather name="star" size={20} color={AppColors.gold} />
                </View>
                <View style={styles.settingText}>
                  <ThemedText
                    style={[styles.settingLabel, { color: AppColors.gold }]}
                  >
                    Go Premium
                  </ThemedText>
                  <ThemedText style={[styles.settingDescription, descColor]}>
                    Unlock Sacred Mode, Visual Packs, and more
                  </ThemedText>
                </View>
                <Feather
                  name="chevron-right"
                  size={20}
                  color={AppColors.gold}
                />
              </View>
            </Pressable>
          </View>
        )}

        {/* About */}
        <View style={styles.section}>
          <ThemedText style={[styles.sectionTitle, sectionTitleColor]}>
            About
          </ThemedText>

          <View style={styles.aboutCard}>
            <GlassBackdrop of={styles.aboutCard} />
            <ThemedText style={[styles.aboutTitle, labelColor]}>
              Shiva Meditation
            </ThemedText>
            <ThemedText style={[styles.aboutVersion, descColor]}>
              Version 1.0.0
            </ThemedText>
            <ThemedText style={[styles.aboutDescription, descColor]}>
              A sacred space for daily meditation practice, centered on the
              divine energy of Lord Shiva. May your journey bring peace,
              clarity, and spiritual growth.
            </ThemedText>
            <ThemedText style={styles.aboutMantra}>Om Namah Shivaya</ThemedText>
          </View>
        </View>

        {/* Back button */}
        <View style={styles.section}>
          <Pressable
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            testID="button-settings-back"
          >
            <GlassBackdrop of={styles.backButton} />
            <View
              style={[
                styles.backButtonBubble,
                {
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(0,0,0,0.06)",
                },
              ]}
            >
              <Feather name="arrow-left" size={20} color={colors.textPrimary} />
            </View>
            <ThemedText style={[styles.backButtonLabel, labelColor]}>
              Back
            </ThemedText>
          </Pressable>
        </View>
      </KeyboardAwareScrollViewCompat>
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 14,
    backgroundColor: "rgba(127,127,127,0.12)",
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentItemOn: { backgroundColor: AppColors.gold },
  segmentText: { fontSize: 14, fontWeight: "600" },
  segmentTextOn: { color: "#2A1606" },
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  section: {
    marginBottom: Spacing["3xl"],
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: Spacing.lg,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.subtle,
  },
  settingRowVertical: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    ...Shadows.subtle,
  },
  settingInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(232, 117, 26, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
  settingDescription: {
    fontSize: 13,
    marginTop: 2,
  },
  timePickerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: Spacing.md,
    paddingLeft: Spacing.lg,
    gap: Spacing.sm,
  },
  timeText: {
    fontSize: 14,
  },
  slider: {
    width: "100%",
    height: 40,
    marginTop: Spacing.md,
  },
  aboutCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    ...Shadows.card,
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Spacing.xs,
  },
  aboutVersion: {
    fontSize: 13,
    marginBottom: Spacing.lg,
  },
  aboutDescription: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 22,
    marginBottom: Spacing.lg,
  },
  aboutMantra: {
    fontSize: 16,
    fontWeight: "600",
    color: AppColors.saffron,
    fontStyle: "italic",
  },
  premiumBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: "rgba(212, 168, 67, 0.3)",
  },
  premiumBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: AppColors.gold,
    letterSpacing: 0.5,
  },
  goPremiumCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  goPremiumContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    gap: Spacing.md,
    ...Shadows.subtle,
  },
  backButtonBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonLabel: {
    fontSize: 16,
    fontWeight: "600",
  },
});
