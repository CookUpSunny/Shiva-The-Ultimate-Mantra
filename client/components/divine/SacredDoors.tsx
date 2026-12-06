import React, { useCallback, useEffect, useRef } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Divine, DivineFonts, type DivineImage } from "@/constants/divine";
import { DoorLightGPU } from "@/components/divine/DoorLightGPU";

interface SacredDoorsProps {
  onOpened: () => void;
  /** Door artwork with the seam at its horizontal centre; split into two leaves. Drawn in code when absent. */
  art?: DivineImage;
}

const GOLD = "rgba(242, 194, 107, 0.85)";
const GOLD_DIM = "rgba(242, 194, 107, 0.35)";

/** One half of the door artwork, cover-fitted to the screen and split at the seam. */
function ArtHalf({
  side,
  half,
  height,
  art,
}: {
  side: "left" | "right";
  half: number;
  height: number;
  art: DivineImage;
}) {
  const screenW = half * 2;
  const imgW = Math.max(screenW, height / art.aspect);
  const imgH = imgW * art.aspect;
  const left = (screenW - imgW) / 2 - (side === "right" ? half : 0);
  return (
    <Image
      source={art.source}
      resizeMode="cover"
      style={{
        position: "absolute",
        left,
        top: (height - imgH) / 2,
        width: imgW,
        height: imgH,
      }}
    />
  );
}

/** One carved leaf of the temple door. `side` decides which half of the centre emblem it carries. */
function DoorLeaf({
  side,
  width,
  height,
  art,
}: {
  side: "left" | "right";
  width: number;
  height: number;
  art?: DivineImage;
}) {
  const inner = side === "left" ? { right: 0 } : { left: 0 };
  const emblem = Math.min(width * 1.25, 230);
  const panelW = width - 44;

  return (
    <View style={{ width, height, overflow: "hidden" }}>
      {art ? (
        <ArtHalf side={side} half={width} height={height} art={art} />
      ) : (
        <>
          <LinearGradient
            colors={["#2B170A", "#1A0D05", "#2E190B", "#140A04"]}
            locations={[0, 0.4, 0.7, 1]}
            start={{ x: side === "left" ? 0 : 1, y: 0 }}
            end={{ x: side === "left" ? 1 : 0, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          {/* carved panels */}
          <View
            style={[styles.frame, { left: 14, right: 14, top: 14, bottom: 14 }]}
          />
          {[{ top: height * 0.07 }, { bottom: height * 0.07 }].map((pos, i) => (
            <View
              key={i}
              style={[
                styles.panel,
                { width: panelW, height: height * 0.24, left: 22 },
                pos,
              ]}
            >
              <View style={styles.panelInner}>
                <View
                  style={[
                    styles.diamond,
                    { width: panelW * 0.42, height: panelW * 0.42 },
                  ]}
                >
                  <View style={[styles.diamondInner]} />
                </View>
              </View>
            </View>
          ))}
          {/* bell hanging at the top of each leaf */}
          <View
            style={[
              styles.bell,
              { left: width / 2 - 9, top: height * 0.07 + height * 0.24 + 6 },
            ]}
          />
          {/* bronze studs */}
          {[0.36, 0.64].map((y) =>
            [0.25, 0.55].map((x) => (
              <View
                key={`${x}${y}`}
                style={[styles.stud, { top: height * y, left: width * x }]}
              />
            )),
          )}
          {/* door ring near the seam */}
          <View
            style={[
              styles.ring,
              { top: height * 0.56, [side === "left" ? "right" : "left"]: 26 },
            ]}
          />
        </>
      )}
      {/* half of the Om emblem, split by the seam */}
      {art ? null : (
        <View
          style={[
            styles.emblem,
            {
              width: emblem,
              height: emblem,
              borderRadius: emblem / 2,
              top: height * 0.36 - emblem / 2,
              [side === "left" ? "right" : "left"]: -emblem / 2,
            },
          ]}
        >
          <View
            style={[styles.emblemInner, { borderRadius: emblem / 2 - 10 }]}
          />
          <ThemedText
            style={[styles.om, { fontSize: emblem * 0.5 }]}
            maxFontSizeMultiplier={1}
          >
            ॐ
          </ThemedText>
        </View>
      )}
      {/* edge shading toward the seam */}
      <LinearGradient
        colors={
          side === "left"
            ? ["transparent", "rgba(0,0,0,0.5)"]
            : ["rgba(0,0,0,0.5)", "transparent"]
        }
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.seamShade, inner]}
      />
    </View>
  );
}

/**
 * The opening: carved temple doors with light leaking through the seam,
 * which swing open onto the main menu waiting behind them. Tap to skip.
 */
export function SacredDoors({ onOpened, art }: SacredDoorsProps) {
  const { width, height } = useWindowDimensions();
  const half = width / 2;
  const done = useRef(false);
  // The TypeGPU light draws its own seam; hide the simple fallback once it runs.
  const fallback = useSharedValue(1);
  const onGpuReady = useCallback(() => {
    fallback.value = withTiming(0, { duration: 300 });
  }, [fallback]);

  const enter = useSharedValue(0);
  const seam = useSharedValue(0);
  const open = useSharedValue(0);
  const flash = useSharedValue(0);
  const title = useSharedValue(0);

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onOpened();
  };
  const thud = () =>
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});

  useEffect(() => {
    enter.value = withTiming(1, {
      duration: 900,
      easing: Easing.out(Easing.cubic),
    });
    title.value = withDelay(
      400,
      withSequence(
        withTiming(1, { duration: 900 }),
        withDelay(700, withTiming(0, { duration: 500 })),
      ),
    );
    seam.value = withDelay(
      900,
      withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
    );
    open.value = withDelay(
      2100,
      withTiming(
        1,
        { duration: 1700, easing: Easing.bezier(0.65, 0, 0.25, 1) },
        (ok) => {
          if (ok) runOnJS(finish)();
        },
      ),
    );
    flash.value = withDelay(
      2050,
      withSequence(
        withTiming(1, { duration: 450, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 1300, easing: Easing.in(Easing.quad) }),
      ),
    );
    const t1 = setTimeout(thud, 2150);
    const guard = setTimeout(finish, 5200);
    return () => {
      clearTimeout(t1);
      clearTimeout(guard);
    };
  }, []);

  const skip = () => {
    if (open.value > 0) return;
    open.value = withTiming(
      1,
      { duration: 900, easing: Easing.bezier(0.65, 0, 0.25, 1) },
      (ok) => {
        if (ok) runOnJS(finish)();
      },
    );
    flash.value = withSequence(
      withTiming(0.8, { duration: 250 }),
      withTiming(0, { duration: 700 }),
    );
  };

  const wrapStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.max(0, open.value - 0.75) * 4,
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: 1 - Math.min(1, open.value * 2.5),
  }));
  const doorsIn = useAnimatedStyle(() => ({ opacity: enter.value }));
  const leftStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { translateX: -half / 2 },
      { rotateY: `${open.value * 105}deg` },
      { translateX: half / 2 },
      { scale: 1 + open.value * 0.08 },
    ],
  }));
  const rightStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 900 },
      { translateX: half / 2 },
      { rotateY: `${-open.value * 105}deg` },
      { translateX: -half / 2 },
      { scale: 1 + open.value * 0.08 },
    ],
  }));
  const seamStyle = useAnimatedStyle(() => ({
    opacity: seam.value * (1 - open.value) * fallback.value,
    transform: [{ scaleX: 0.4 + seam.value * 1.2 + open.value * 6 }],
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value * 0.5 }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: title.value,
    transform: [{ translateY: (1 - title.value) * 8 }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, wrapStyle]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: Divine.night },
          backStyle,
        ]}
        pointerEvents="none"
      />
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={skip}
        accessibilityLabel="Open the doors"
      >
        <Animated.View
          style={[
            styles.leaf,
            { left: 0, width: half, height },
            doorsIn,
            leftStyle,
          ]}
        >
          <DoorLeaf side="left" width={half} height={height} art={art} />
        </Animated.View>
        <Animated.View
          style={[
            styles.leaf,
            { left: half, width: half, height },
            doorsIn,
            rightStyle,
          ]}
        >
          <DoorLeaf side="right" width={half} height={height} art={art} />
        </Animated.View>

        {/* light leaking through the seam */}
        <Animated.View
          style={[styles.seam, { left: half - 30, height }, seamStyle]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={[
              "transparent",
              "rgba(255,190,90,0.55)",
              "rgba(255,245,220,1)",
              "rgba(255,190,90,0.55)",
              "transparent",
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <DoorLightGPU seam={seam} open={open} onReady={onGpuReady} />

        <Animated.View
          style={[styles.titleShade, { height: height * 0.4 }, titleStyle]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={["transparent", "rgba(7,5,13,0.85)"]}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          style={[styles.titleWrap, { bottom: height * 0.12 }, titleStyle]}
          pointerEvents="none"
        >
          <ThemedText style={styles.sanskrit}>ॐ नमः शिवाय</ThemedText>
          <ThemedText
            style={styles.title}
            adjustsFontSizeToFit
            numberOfLines={1}
          >
            SHIVA
          </ThemedText>
          <ThemedText style={styles.subtitle}>THE ULTIMATE MANTRA</ThemedText>
        </Animated.View>

        <Animated.View
          style={[StyleSheet.absoluteFill, styles.flash, flashStyle]}
          pointerEvents="none"
        />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  leaf: { position: "absolute", top: 0, backfaceVisibility: "hidden" },
  frame: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: GOLD_DIM,
    borderRadius: 4,
  },
  panel: {
    position: "absolute",
    borderWidth: 1.5,
    borderColor: GOLD,
    borderRadius: 6,
    padding: 7,
    backgroundColor: "rgba(0,0,0,0.18)",
  },
  panelInner: {
    flex: 1,
    borderWidth: 1,
    borderColor: GOLD_DIM,
    borderRadius: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  diamond: {
    transform: [{ rotate: "45deg" }],
    borderWidth: 1.5,
    borderColor: GOLD,
    padding: 6,
  },
  diamondInner: {
    flex: 1,
    borderWidth: 1,
    borderColor: GOLD_DIM,
    backgroundColor: "rgba(242,194,107,0.08)",
  },
  bell: {
    position: "absolute",
    width: 18,
    height: 14,
    borderTopLeftRadius: 9,
    borderTopRightRadius: 9,
    backgroundColor: "#B9852F",
    borderWidth: 1,
    borderColor: "#FFE3A3",
  },
  stud: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#C9932F",
    borderWidth: 1,
    borderColor: "#FFE3A3",
    shadowColor: "#000",
    shadowOpacity: 0.6,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  ring: {
    position: "absolute",
    width: 34,
    height: 40,
    borderRadius: 18,
    borderWidth: 3.5,
    borderColor: "#C9932F",
  },
  emblem: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: GOLD,
    backgroundColor: "rgba(20, 10, 4, 0.85)",
  },
  emblemInner: {
    ...StyleSheet.absoluteFillObject,
    margin: 10,
    borderWidth: 1,
    borderColor: GOLD_DIM,
  },
  om: {
    fontFamily: undefined,
    color: Divine.gold,
    textShadowColor: "rgba(255, 170, 60, 0.9)",
    textShadowRadius: 18,
    textShadowOffset: { width: 0, height: 0 },
  },
  seamShade: { position: "absolute", top: 0, bottom: 0, width: 40 },
  seam: { position: "absolute", top: 0, width: 60 },
  titleShade: { position: "absolute", left: 0, right: 0, bottom: 0 },
  titleWrap: {
    position: "absolute",
    left: 24,
    right: 24,
    alignItems: "center",
  },
  sanskrit: {
    fontSize: 18,
    color: Divine.goldBright,
    letterSpacing: 2,
    marginBottom: 6,
  },
  title: {
    fontFamily: DivineFonts.display,
    fontSize: 46,
    letterSpacing: 14,
    color: Divine.text,
    textShadowColor: "rgba(255, 180, 80, 0.9)",
    textShadowRadius: 22,
    textShadowOffset: { width: 0, height: 0 },
  },
  subtitle: {
    fontFamily: DivineFonts.displayRegular,
    fontSize: 12,
    letterSpacing: 5,
    color: Divine.textSoft,
    marginTop: 4,
  },
  flash: { backgroundColor: "#FFF4DC" },
});
