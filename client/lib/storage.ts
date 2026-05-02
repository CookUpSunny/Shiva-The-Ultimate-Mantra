import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEYS = {
  USER_PROGRESS: "@shiva_meditation_progress",
  SETTINGS: "@shiva_meditation_settings",
  MEDITATION_HISTORY: "@shiva_meditation_history",
  VISUAL_PREFS: "@shiva_visual_prefs",
  JOURNAL: "@shiva_journal",
  CHALLENGE: "@shiva_challenge",
};

export interface UserProgress {
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  totalMinutes: number;
  level: number;
  lastMeditationDate: string | null;
  achievements: string[];
}

export interface MeditationSession {
  id: string;
  date: string;
  duration: number;
  completed: boolean;
}

export interface AppSettings {
  dailyReminderEnabled: boolean;
  reminderTime: string;
  audioVolume: number;
  sacredMode: boolean;
}

export interface VisualPrefs {
  selectedPack: string;
  favorites: string[];
  autoRotate: boolean;
}

const DEFAULT_PROGRESS: UserProgress = {
  currentStreak: 0,
  longestStreak: 0,
  totalSessions: 0,
  totalMinutes: 0,
  level: 1,
  lastMeditationDate: null,
  achievements: [],
};

const DEFAULT_SETTINGS: AppSettings = {
  dailyReminderEnabled: false,
  reminderTime: "08:00",
  audioVolume: 0.8,
  sacredMode: false,
};

const DEFAULT_VISUAL_PREFS: VisualPrefs = {
  selectedPack: "default",
  favorites: [],
  autoRotate: false,
};

export const LEVELS = [
  { level: 1, name: "Seeker", minSessions: 0, badge: "seeker" },
  { level: 2, name: "Devotee", minSessions: 7, badge: "devotee" },
  { level: 3, name: "Sage", minSessions: 30, badge: "sage" },
  { level: 4, name: "Enlightened", minSessions: 100, badge: "sage" },
];

export function getLevelInfo(totalSessions: number) {
  let currentLevel = LEVELS[0];
  let nextLevel = LEVELS[1];
  
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (totalSessions >= LEVELS[i].minSessions) {
      currentLevel = LEVELS[i];
      nextLevel = LEVELS[i + 1] || null;
      break;
    }
  }
  
  const sessionsToNextLevel = nextLevel 
    ? nextLevel.minSessions - totalSessions 
    : 0;
  const progress = nextLevel 
    ? (totalSessions - currentLevel.minSessions) / (nextLevel.minSessions - currentLevel.minSessions) 
    : 1;
  
  return { currentLevel, nextLevel, sessionsToNextLevel, progress };
}

export async function getUserProgress(): Promise<UserProgress> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.USER_PROGRESS);
    if (data) {
      return { ...DEFAULT_PROGRESS, ...JSON.parse(data) };
    }
    return DEFAULT_PROGRESS;
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export async function saveUserProgress(progress: UserProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PROGRESS, JSON.stringify(progress));
  } catch (error) {
    console.error("Failed to save user progress:", error);
  }
}

export async function recordMeditationSession(durationMinutes: number): Promise<UserProgress> {
  const progress = await getUserProgress();
  const today = new Date().toISOString().split("T")[0];
  
  const isNewDay = progress.lastMeditationDate !== today;
  const isConsecutive = progress.lastMeditationDate 
    ? isNextDay(progress.lastMeditationDate, today) 
    : true;
  
  let newStreak = progress.currentStreak;
  if (isNewDay) {
    if (isConsecutive || progress.currentStreak === 0) {
      newStreak = progress.currentStreak + 1;
    } else {
      newStreak = 1;
    }
  }
  
  const newProgress: UserProgress = {
    ...progress,
    currentStreak: newStreak,
    longestStreak: Math.max(progress.longestStreak, newStreak),
    totalSessions: progress.totalSessions + 1,
    totalMinutes: progress.totalMinutes + durationMinutes,
    lastMeditationDate: today,
    level: getLevelInfo(progress.totalSessions + 1).currentLevel.level,
  };
  
  await saveUserProgress(newProgress);
  return newProgress;
}

function isNextDay(date1: string, date2: string): boolean {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = d2.getTime() - d1.getTime();
  const diffDays = diffTime / (1000 * 60 * 60 * 24);
  return diffDays === 1;
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (data) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    }
    return DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error("Failed to save settings:", error);
  }
}

export async function getMeditationHistory(): Promise<MeditationSession[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.MEDITATION_HISTORY);
    if (data) {
      return JSON.parse(data);
    }
    return [];
  } catch {
    return [];
  }
}

export async function addMeditationToHistory(session: MeditationSession): Promise<void> {
  try {
    const history = await getMeditationHistory();
    history.unshift(session);
    const trimmedHistory = history.slice(0, 100);
    await AsyncStorage.setItem(STORAGE_KEYS.MEDITATION_HISTORY, JSON.stringify(trimmedHistory));
  } catch (error) {
    console.error("Failed to save meditation history:", error);
  }
}

export async function getVisualPrefs(): Promise<VisualPrefs> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.VISUAL_PREFS);
    if (data) {
      return { ...DEFAULT_VISUAL_PREFS, ...JSON.parse(data) };
    }
    return DEFAULT_VISUAL_PREFS;
  } catch {
    return DEFAULT_VISUAL_PREFS;
  }
}

export async function saveVisualPrefs(prefs: VisualPrefs): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.VISUAL_PREFS, JSON.stringify(prefs));
  } catch (error) {
    console.error("Failed to save visual prefs:", error);
  }
}

// ─── Journal ────────────────────────────────────────────────────────────────

export interface JournalEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  sessionLength?: number;
  locationName?: string;
  locationId?: string;
}

export async function getJournalEntries(): Promise<JournalEntry[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.JOURNAL);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveJournalEntries(entries: JournalEntry[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.JOURNAL, JSON.stringify(entries));
  } catch {}
}

// ─── 28-Day Challenge ────────────────────────────────────────────────────────

export interface ChallengeProgress {
  completedDays: number[];
  startDate: string | null;
}

const DEFAULT_CHALLENGE: ChallengeProgress = {
  completedDays: [],
  startDate: null,
};

export async function getChallengeProgress(): Promise<ChallengeProgress> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.CHALLENGE);
    return data ? { ...DEFAULT_CHALLENGE, ...JSON.parse(data) } : DEFAULT_CHALLENGE;
  } catch {
    return DEFAULT_CHALLENGE;
  }
}

export async function saveChallengeProgress(progress: ChallengeProgress): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.CHALLENGE, JSON.stringify(progress));
  } catch {}
}
