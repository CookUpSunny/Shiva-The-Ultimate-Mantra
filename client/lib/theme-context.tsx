import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const THEME_KEY = "@shiva_color_scheme";

export interface ThemeColors {
  background: string;
  backgroundGradient: [string, string, string];
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  border: string;
  headerBg: string;
  headerTint: string;
  sectionLabel: string;
  statCardBg: string;
  inputBg: string;
}

const LIGHT: ThemeColors = {
  background: "#FDF5E6",
  backgroundGradient: ["#FDF5E6", "#F5E6C8", "#F0D89A"],
  surface: "#FFFFFF",
  surfaceElevated: "#FFFFFF",
  textPrimary: "#2C1810",
  textSecondary: "#7A6652",
  border: "rgba(212,168,67,0.25)",
  headerBg: "#FDF5E6",
  headerTint: "#2C1810",
  sectionLabel: "#E8751A",
  statCardBg: "#FFFFFF",
  inputBg: "rgba(212,168,67,0.08)",
};

const DARK: ThemeColors = {
  background: "#0C0C1A",
  backgroundGradient: ["#0C0C1A", "#111120", "#1A1030"],
  surface: "rgba(255,255,255,0.07)",
  surfaceElevated: "rgba(255,255,255,0.10)",
  textPrimary: "rgba(255,255,255,0.93)",
  textSecondary: "rgba(255,255,255,0.50)",
  border: "rgba(212,168,67,0.22)",
  headerBg: "#0C0C1A",
  headerTint: "rgba(255,255,255,0.93)",
  sectionLabel: "#E8C96A",
  statCardBg: "rgba(255,255,255,0.07)",
  inputBg: "rgba(212,168,67,0.10)",
};

interface ThemeContextType {
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: true,
  colors: DARK,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Dark is the default look of the redesign; light stays available in Settings.
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then((val) => {
        if (val === "light") setIsDark(false);
      })
      .catch(() => {});
  }, []);

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    try {
      await AsyncStorage.setItem(THEME_KEY, next ? "dark" : "light");
    } catch {}
  };

  return (
    <ThemeContext.Provider
      value={{ isDark, colors: isDark ? DARK : LIGHT, toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
