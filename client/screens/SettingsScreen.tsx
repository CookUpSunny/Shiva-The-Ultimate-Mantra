import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet, Switch, Pressable, Platform, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";
import * as Haptics from "expo-haptics";
import * as Notifications from "expo-notifications";

import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius } from "@/constants/theme";
import { getSettings, saveSettings, AppSettings } from "@/lib/storage";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();

  const [settings, setSettings] = useState<AppSettings>({
    dailyReminderEnabled: false,
    reminderTime: "08:00",
    audioVolume: 0.8,
  });
  const [notificationPermission, setNotificationPermission] = useState<string>("undetermined");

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

  const handleReminderToggle = useCallback(async (value: boolean) => {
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
  }, [settings]);

  const handleVolumeChange = useCallback(async (value: number) => {
    const newSettings = { ...settings, audioVolume: value };
    setSettings(newSettings);
    await saveSettings(newSettings);
  }, [settings]);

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

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.deepBlue, AppColors.background, "#050810"]}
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
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Notifications</ThemedText>
          
          <View style={styles.settingRow}>
            <View style={styles.settingInfo}>
              <View style={styles.settingIconContainer}>
                <Feather name="bell" size={20} color={AppColors.saffron} />
              </View>
              <View style={styles.settingText}>
                <ThemedText style={styles.settingLabel}>Daily Reminder</ThemedText>
                <ThemedText style={styles.settingDescription}>
                  Get a gentle reminder to meditate
                </ThemedText>
              </View>
            </View>
            <Switch
              value={settings.dailyReminderEnabled}
              onValueChange={handleReminderToggle}
              trackColor={{ false: AppColors.border, true: "rgba(255, 107, 53, 0.4)" }}
              thumbColor={settings.dailyReminderEnabled ? AppColors.saffron : AppColors.textSecondary}
              ios_backgroundColor={AppColors.border}
            />
          </View>

          {settings.dailyReminderEnabled ? (
            <View style={styles.timePickerContainer}>
              <Feather name="clock" size={18} color={AppColors.textSecondary} />
              <ThemedText style={styles.timeText}>
                Reminder at {settings.reminderTime}
              </ThemedText>
            </View>
          ) : null}
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Audio</ThemedText>
          
          <View style={styles.settingRowVertical}>
            <View style={styles.settingInfo}>
              <View style={styles.settingIconContainer}>
                <Feather name="volume-2" size={20} color={AppColors.saffron} />
              </View>
              <View style={styles.settingText}>
                <ThemedText style={styles.settingLabel}>Mantra Volume</ThemedText>
                <ThemedText style={styles.settingDescription}>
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
              maximumTrackTintColor={AppColors.border}
              thumbTintColor={AppColors.saffron}
            />
          </View>
        </View>

        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>About</ThemedText>
          
          <View style={styles.aboutCard}>
            <ThemedText style={styles.aboutTitle}>Shiva Meditation</ThemedText>
            <ThemedText style={styles.aboutVersion}>Version 1.0.0</ThemedText>
            <ThemedText style={styles.aboutDescription}>
              A sacred space for daily meditation practice, centered on the divine energy of Lord Shiva. 
              May your journey bring peace, clarity, and spiritual growth.
            </ThemedText>
            <ThemedText style={styles.aboutMantra}>Om Namah Shivaya</ThemedText>
          </View>
        </View>
      </KeyboardAwareScrollViewCompat>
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
  section: {
    marginBottom: Spacing["3xl"],
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: AppColors.saffron,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: Spacing.lg,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  settingRowVertical: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: AppColors.border,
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
    backgroundColor: "rgba(255, 107, 53, 0.15)",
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
    color: AppColors.textPrimary,
  },
  settingDescription: {
    fontSize: 13,
    color: AppColors.textSecondary,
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
    color: AppColors.textSecondary,
  },
  slider: {
    width: "100%",
    height: 40,
    marginTop: Spacing.md,
  },
  aboutCard: {
    backgroundColor: AppColors.surface,
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: AppColors.border,
    alignItems: "center",
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: Spacing.xs,
  },
  aboutVersion: {
    fontSize: 13,
    color: AppColors.textSecondary,
    marginBottom: Spacing.lg,
  },
  aboutDescription: {
    fontSize: 14,
    color: AppColors.textSecondary,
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
});
