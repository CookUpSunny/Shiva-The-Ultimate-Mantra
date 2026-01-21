import { Colors, AppColors } from "@/constants/theme";

export function useTheme() {
  const theme = Colors.dark;

  return {
    theme,
    isDark: true,
    appColors: AppColors,
  };
}
