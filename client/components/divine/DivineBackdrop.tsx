import React, { useEffect } from "react";
import { Image, StyleSheet, View, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

import { Divine, type DivineImage } from "@/constants/divine";

interface DivineBackdropProps {
  image: DivineImage;
  /** Height of the clear image area as a fraction of the screen (it fades out below). */
  reach?: number;
  dim?: number;
}

/**
 * Full-bleed artwork that never crops the subject: the image is fitted to the
 * screen width at the top, a blurred copy fills the rest, and both melt into
 * temple darkness. Replaces "cover", which cut off Shiva's crown and trident
 * on tall iPhones.
 */
export function DivineBackdrop({
  image,
  reach = 0.72,
  dim = 0,
}: DivineBackdropProps) {
  const { width, height } = useWindowDimensions();
  const imgH = Math.min(width * image.aspect, height * reach + 80);
  const imgW = imgH / image.aspect;
  const drift = useSharedValue(1);

  useEffect(() => {
    drift.value = withRepeat(
      withTiming(1.06, { duration: 18000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true,
    );
  }, [drift]);

  const driftStyle = useAnimatedStyle(() => ({
    transform: [{ scale: drift.value }],
  }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <View
        style={[StyleSheet.absoluteFill, { backgroundColor: Divine.night }]}
      />
      <Image
        source={image.source}
        blurRadius={40}
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, { opacity: 0.5 }]}
      />
      <Animated.View
        style={[
          {
            position: "absolute",
            top: 0,
            left: (width - imgW) / 2,
            width: imgW,
            height: imgH,
          },
          driftStyle,
        ]}
      >
        <Image
          source={image.source}
          resizeMode="cover"
          style={{ width: imgW, height: imgH }}
        />
        {imgW < width ? (
          <>
            <LinearGradient
              colors={[Divine.night, "transparent"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.side, { left: 0 }]}
            />
            <LinearGradient
              colors={["transparent", Divine.night]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.side, { right: 0 }]}
            />
          </>
        ) : null}
      </Animated.View>
      <LinearGradient
        colors={[
          "rgba(7,5,13,0.55)",
          "transparent",
          "transparent",
          "rgba(7,5,13,0.85)",
          Divine.night,
        ]}
        locations={fadeStops(imgH / height)}
        style={StyleSheet.absoluteFill}
      />
      {dim ? (
        <View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: `rgba(7,5,13,${dim})` },
          ]}
        />
      ) : null}
    </View>
  );
}

function fadeStops(f: number): [number, number, number, number, number] {
  const a = Math.min(0.9, Math.max(0.2, f - 0.28));
  const b = Math.min(0.98, Math.max(a + 0.05, f - 0.04));
  return [0, 0.16, a, b, 1];
}

const styles = StyleSheet.create({
  side: { position: "absolute", top: 0, bottom: 0, width: 60 },
});
