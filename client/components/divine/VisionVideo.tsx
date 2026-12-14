import React, { useEffect, useRef } from "react";
import { Platform, StyleSheet, View, type ViewStyle } from "react-native";
import MaskedView from "@react-native-masked-view/masked-view";
import { useIsFocused } from "@react-navigation/native";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEventListener } from "expo";
import { LinearGradient } from "expo-linear-gradient";

// Mazi's vision clips, cropped to portrait and compressed (client/assets/video).
const CLIPS = [
  require("../../assets/video/vision-01.mp4"),
  require("../../assets/video/vision-02.mp4"),
  require("../../assets/video/vision-03.mp4"),
];

interface VisionVideoProps {
  height: number;
  /** Kept for callers; the clip now fades to transparent, so whatever is behind shows through. */
  fadeTo?: string;
  style?: ViewStyle;
}

/** Silent background film: plays the vision clips one after another, only while the screen is visible. */
export function VisionVideo({ height, style }: VisionVideoProps) {
  const index = useRef(0);
  const focused = useIsFocused();
  const player = useVideoPlayer(CLIPS[0], (p) => {
    p.muted = true;
    p.loop = false;
    p.audioMixingMode = "mixWithOthers";
  });

  useEventListener(player, "playToEnd", () => {
    index.current = (index.current + 1) % CLIPS.length;
    player.replace(CLIPS[index.current]);
    player.play();
  });

  useEffect(() => {
    if (focused) player.play();
    else player.pause();
  }, [focused, player]);

  const film = (
    <>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
      />
      {/* Darken the top for the header and soften the middle for the text. */}
      <LinearGradient
        colors={["rgba(7,5,13,0.55)", "transparent", "rgba(7,5,13,0.25)"]}
        locations={[0, 0.3, 1]}
        style={StyleSheet.absoluteFill}
      />
    </>
  );

  const frame: ViewStyle = {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height,
  };

  // Web: CSS masks give the same feathered edges as the native MaskedView.
  if (Platform.OS === "web") {
    return (
      <View style={[frame, WEB_MASK as ViewStyle, style]} pointerEvents="none">
        {film}
      </View>
    );
  }

  // Native: the clip's alpha fades out at the bottom and feathers at the sides,
  // so it melts into the screen with no visible edge.
  return (
    <MaskedView
      style={[frame, style]}
      pointerEvents="none"
      maskElement={
        <LinearGradient
          colors={FADE_DOWN}
          locations={FADE_DOWN_AT}
          style={StyleSheet.absoluteFill}
        />
      }
    >
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <LinearGradient
            colors={FADE_SIDES}
            locations={FADE_SIDES_AT}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        }
      >
        {film}
      </MaskedView>
    </MaskedView>
  );
}

// Eased alpha ramps (ease-out), so the fade has no visible band.
const FADE_DOWN = [
  "rgba(0,0,0,1)",
  "rgba(0,0,0,1)",
  "rgba(0,0,0,0.82)",
  "rgba(0,0,0,0.5)",
  "rgba(0,0,0,0.2)",
  "rgba(0,0,0,0.05)",
  "rgba(0,0,0,0)",
] as const;
const FADE_DOWN_AT = [0, 0.4, 0.55, 0.7, 0.83, 0.93, 1] as const;
const FADE_SIDES = [
  "rgba(0,0,0,0.15)",
  "rgba(0,0,0,0.75)",
  "rgba(0,0,0,1)",
  "rgba(0,0,0,1)",
  "rgba(0,0,0,0.75)",
  "rgba(0,0,0,0.15)",
] as const;
const FADE_SIDES_AT = [0, 0.08, 0.2, 0.8, 0.92, 1] as const;

const WEB_GRADIENTS =
  "linear-gradient(to bottom, #000 0%, #000 40%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0.2) 83%, rgba(0,0,0,0.05) 93%, transparent 100%), " +
  "linear-gradient(to right, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.75) 8%, #000 20%, #000 80%, rgba(0,0,0,0.75) 92%, rgba(0,0,0,0.15) 100%)";
const WEB_MASK = {
  overflow: "hidden",
  maskImage: WEB_GRADIENTS,
  WebkitMaskImage: WEB_GRADIENTS,
  maskComposite: "intersect",
  WebkitMaskComposite: "source-in",
};
