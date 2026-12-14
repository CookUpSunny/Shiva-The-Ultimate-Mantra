import React from "react";
import { Image, StyleSheet, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import type { DivineImage } from "@/constants/divine";

/**
 * Artwork across the top of a tab, fitted to the screen width so nothing is
 * cropped from the sides, melting into the screen's background below.
 */
export function ScreenHero({
  image,
  height,
  fadeTo,
}: {
  image: DivineImage;
  height: number;
  fadeTo: string;
}) {
  const { width } = useWindowDimensions();
  const imgH = width * image.aspect;
  return (
    <View style={[styles.wrap, { height }]} pointerEvents="none">
      <Image
        source={image.source}
        resizeMode="cover"
        style={{
          position: "absolute",
          left: 0,
          top: Math.min(0, (height - imgH) * 0.35),
          width,
          height: imgH,
        }}
      />
      <LinearGradient
        colors={["rgba(7,5,13,0.6)", "transparent", "transparent", fadeTo]}
        locations={[0, 0.25, 0.55, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", top: 0, left: 0, right: 0, overflow: "hidden" },
});
