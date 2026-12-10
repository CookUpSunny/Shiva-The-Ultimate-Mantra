import { StyleSheet, Text, type TextProps } from "react-native";

import { useTheme } from "@/hooks/useTheme";
import { Typography } from "@/constants/theme";

export type ThemedTextProps = TextProps & {
  lightColor?: string;
  darkColor?: string;
  type?: "h1" | "h2" | "h3" | "h4" | "body" | "small" | "link";
};

export function ThemedText({
  style,
  lightColor,
  darkColor,
  type = "body",
  ...rest
}: ThemedTextProps) {
  const { theme, isDark } = useTheme();

  const getColor = () => {
    if (isDark && darkColor) {
      return darkColor;
    }

    if (!isDark && lightColor) {
      return lightColor;
    }

    if (type === "link") {
      return theme.link;
    }

    return theme.text;
  };

  const getTypeStyle = () => {
    switch (type) {
      case "h1":
        return Typography.h1;
      case "h2":
        return Typography.h2;
      case "h3":
        return Typography.h3;
      case "h4":
        return Typography.h4;
      case "body":
        return Typography.body;
      case "small":
        return Typography.small;
      case "link":
        return Typography.link;
      default:
        return Typography.body;
    }
  };

  // The type presets set a lineHeight. When a screen overrides fontSize
  // without a lineHeight, the preset's smaller lineHeight clips the glyphs
  // (the cut-off titles). Derive a safe lineHeight from the final fontSize.
  const typeStyle = getTypeStyle();
  const flat = StyleSheet.flatten(style) || {};
  const fixLineHeight =
    flat.fontSize != null && flat.lineHeight == null
      ? { lineHeight: Math.ceil(flat.fontSize * 1.3) }
      : null;

  return (
    <Text
      maxFontSizeMultiplier={1.5}
      style={[{ color: getColor() }, typeStyle, style, fixLineHeight]}
      {...rest}
    />
  );
}
