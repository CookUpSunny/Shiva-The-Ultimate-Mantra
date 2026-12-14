import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import { usePremium } from "@/lib/premium";
import {
  getJournalEntries,
  saveJournalEntries,
  JournalEntry,
} from "@/lib/storage";
import { useTheme } from "@/lib/theme-context";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";
import type { WisdomStackParamList } from "@/navigation/WisdomStackNavigator";
import { GlassBackdrop } from "@/components/divine/Glass";

type JournalRouteProp = RouteProp<WisdomStackParamList, "Journal">;

export default function JournalScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<JournalRouteProp>();
  const { isPremium } = usePremium();
  const { colors } = useTheme();

  const prefillSessionLength = route.params?.sessionLength;
  const prefillLocationName = route.params?.locationName;
  const prefillLocationId = route.params?.locationId;

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editEntry, setEditEntry] = useState<JournalEntry | null>(null);
  const [titleText, setTitleText] = useState("");
  const [bodyText, setBodyText] = useState("");
  const [sessionLengthText, setSessionLengthText] = useState("");
  const [locationNameDraft, setLocationNameDraft] = useState<
    string | undefined
  >(undefined);
  const [locationIdDraft, setLocationIdDraft] = useState<string | undefined>(
    undefined,
  );

  const autoOpenedRef = useRef(false);

  useEffect(() => {
    getJournalEntries().then(setEntries);
  }, []);

  useEffect(() => {
    if (prefillSessionLength && isPremium && !autoOpenedRef.current) {
      autoOpenedRef.current = true;
      setEditEntry(null);
      setTitleText(
        prefillLocationName ? `Reflection at ${prefillLocationName}` : "",
      );
      setBodyText("");
      setSessionLengthText(String(prefillSessionLength));
      setLocationNameDraft(prefillLocationName);
      setLocationIdDraft(prefillLocationId);
      setModalVisible(true);
    }
  }, [prefillSessionLength, prefillLocationName, prefillLocationId, isPremium]);

  const openNew = useCallback(() => {
    if (!isPremium) {
      navigation.navigate("Premium");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditEntry(null);
    setTitleText("");
    setBodyText("");
    setSessionLengthText("");
    setLocationNameDraft(undefined);
    setLocationIdDraft(undefined);
    setModalVisible(true);
  }, [isPremium, navigation]);

  const openEdit = useCallback(
    (entry: JournalEntry) => {
      if (!isPremium) return;
      setEditEntry(entry);
      setTitleText(entry.title);
      setBodyText(entry.body);
      setSessionLengthText(
        entry.sessionLength ? String(entry.sessionLength) : "",
      );
      setLocationNameDraft(entry.locationName);
      setLocationIdDraft(entry.locationId);
      setModalVisible(true);
    },
    [isPremium],
  );

  const saveEntry = useCallback(async () => {
    if (!titleText.trim() && !bodyText.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const parsedLength = parseInt(sessionLengthText, 10);
    const sessionLength =
      isNaN(parsedLength) || parsedLength <= 0 ? undefined : parsedLength;

    let updated: JournalEntry[];
    if (editEntry) {
      updated = entries.map((e) =>
        e.id === editEntry.id
          ? {
              ...e,
              title: titleText.trim(),
              body: bodyText.trim(),
              sessionLength,
              locationName: locationNameDraft,
              locationId: locationIdDraft,
            }
          : e,
      );
    } else {
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        title: titleText.trim() || "Untitled",
        body: bodyText.trim(),
        sessionLength,
        locationName: locationNameDraft,
        locationId: locationIdDraft,
      };
      updated = [newEntry, ...entries];
    }
    await saveJournalEntries(updated);
    setEntries(updated);
    setModalVisible(false);
  }, [
    titleText,
    bodyText,
    sessionLengthText,
    editEntry,
    entries,
    locationNameDraft,
    locationIdDraft,
  ]);

  const deleteEntry = useCallback(
    async (id: string) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      const updated = entries.filter((e) => e.id !== id);
      await saveJournalEntries(updated);
      setEntries(updated);
    },
    [entries],
  );

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const renderItem = ({
    item,
    index,
  }: {
    item: JournalEntry;
    index: number;
  }) => (
    <Animated.View entering={FadeInDown.delay(index * 60).duration(350)}>
      <Pressable
        onPress={() => openEdit(item)}
        style={styles.entryCard}
        testID={`journal-entry-${item.id}`}
      >
        <GlassBackdrop of={styles.entryCard} />
        <View style={styles.entryHeader}>
          <View style={styles.entryMeta}>
            <Feather name="book" size={14} color={AppColors.gold} />
            <ThemedText style={styles.entryDate}>
              {formatDate(item.date)}
            </ThemedText>
            {item.sessionLength ? (
              <View style={styles.sessionChip}>
                <Feather name="clock" size={10} color={AppColors.saffron} />
                <ThemedText style={styles.sessionChipText}>
                  {item.sessionLength} min
                </ThemedText>
              </View>
            ) : null}
            {item.locationName ? (
              <View style={styles.locationChip}>
                <Feather name="map-pin" size={10} color="#DA291C" />
                <ThemedText style={styles.locationChipText} numberOfLines={1}>
                  {item.locationName}
                </ThemedText>
              </View>
            ) : null}
          </View>
          <Pressable
            onPress={() => deleteEntry(item.id)}
            hitSlop={12}
            testID={`delete-entry-${item.id}`}
          >
            <Feather name="trash-2" size={16} color={AppColors.textSecondary} />
          </Pressable>
        </View>
        <ThemedText style={styles.entryTitle} numberOfLines={1}>
          {item.title}
        </ThemedText>
        <ThemedText style={styles.entryBody} numberOfLines={2}>
          {item.body}
        </ThemedText>
      </Pressable>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + 100,
          },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Feather name="edit-3" size={48} color={AppColors.border} />
            <ThemedText style={styles.emptyTitle}>
              No journal entries yet
            </ThemedText>
            <ThemedText style={styles.emptyBody}>
              {isPremium
                ? "Tap the + button to write your first reflection."
                : "Unlock Premium to start your meditation journal."}
            </ThemedText>
          </View>
        }
      />

      <Pressable
        testID="button-new-journal-entry"
        onPress={openNew}
        style={[styles.fab, { bottom: tabBarHeight + Spacing.lg }]}
      >
        <Feather name="plus" size={24} color="#FFFFFF" />
      </Pressable>

      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={[styles.modal, { backgroundColor: colors.background }]}
        >
          <View style={[styles.modalHeader, { paddingTop: insets.top + 8 }]}>
            <Pressable
              onPress={() => setModalVisible(false)}
              style={styles.modalCancel}
            >
              <ThemedText style={styles.modalCancelText}>Cancel</ThemedText>
            </Pressable>
            <ThemedText style={styles.modalTitle}>
              {editEntry ? "Edit Entry" : "New Entry"}
            </ThemedText>
            <Pressable
              onPress={saveEntry}
              style={styles.modalSave}
              testID="button-save-journal"
            >
              <ThemedText style={styles.modalSaveText}>Save</ThemedText>
            </Pressable>
          </View>

          <View style={styles.modalDivider} />

          <TextInput
            style={[styles.titleInput, { color: colors.textPrimary }]}
            placeholder="Title (optional)"
            placeholderTextColor={colors.textSecondary}
            value={titleText}
            onChangeText={setTitleText}
            maxLength={80}
            returnKeyType="next"
          />

          <View style={styles.sessionRow}>
            <Feather name="clock" size={14} color={AppColors.saffron} />
            <TextInput
              style={[styles.sessionInput, { color: colors.textPrimary }]}
              placeholder="Session length (minutes)"
              placeholderTextColor={colors.textSecondary}
              value={sessionLengthText}
              onChangeText={setSessionLengthText}
              keyboardType="number-pad"
              maxLength={3}
              returnKeyType="next"
              testID="input-session-length"
            />
          </View>

          <View style={styles.bodyDivider} />

          <TextInput
            style={[styles.bodyInput, { color: colors.textPrimary }]}
            placeholder="Write your reflection..."
            placeholderTextColor={colors.textSecondary}
            value={bodyText}
            onChangeText={setBodyText}
            multiline
            textAlignVertical="top"
            autoFocus={!prefillSessionLength}
          />
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { paddingHorizontal: Spacing.lg },
  entryCard: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: AppColors.border,
    ...Shadows.subtle,
  },
  entryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  entryMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  entryDate: {
    fontSize: 12,
    color: AppColors.textSecondary,
  },
  sessionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(232, 117, 26, 0.12)",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sessionChipText: {
    fontSize: 11,
    color: AppColors.saffron,
    fontWeight: "600",
  },
  locationChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(218, 41, 28, 0.10)",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    maxWidth: 180,
  },
  locationChipText: {
    fontSize: 11,
    color: "#DA291C",
    fontWeight: "600",
  },
  entryTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: AppColors.textPrimary,
    marginBottom: 4,
  },
  entryBody: {
    fontSize: 14,
    color: AppColors.textSecondary,
    lineHeight: 20,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 80,
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: AppColors.textPrimary,
    textAlign: "center",
  },
  emptyBody: {
    fontSize: 14,
    color: AppColors.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  fab: {
    position: "absolute",
    right: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: AppColors.saffron,
    justifyContent: "center",
    alignItems: "center",
    ...Shadows.saffronGlow,
  },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  modalCancel: { paddingVertical: 8 },
  modalCancelText: {
    fontSize: 16,
    color: AppColors.textSecondary,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: AppColors.textPrimary,
  },
  modalSave: { paddingVertical: 8 },
  modalSaveText: {
    fontSize: 16,
    fontWeight: "700",
    color: AppColors.saffron,
  },
  modalDivider: {
    height: 1,
    backgroundColor: AppColors.border,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: "700",
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  sessionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  sessionInput: {
    flex: 1,
    fontSize: 15,
  },
  bodyDivider: {
    height: 1,
    backgroundColor: AppColors.border,
    marginHorizontal: Spacing.lg,
  },
  bodyInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
  },
});
