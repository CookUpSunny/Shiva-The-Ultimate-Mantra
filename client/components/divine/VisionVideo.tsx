import React, { useEffect, useRef } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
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
  /** Colour the clip fades into at the bottom (the screen's background). */
  fadeTo: string;
  style?: ViewStyle;
}

/** Silent background film: plays the vision clips one after another, only while the screen is visible. */
export function VisionVideo({ height, fadeTo, style }: VisionVideoProps) {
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

  return (
    <View
      style={[
        {
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height,
          overflow: "hidden",
        },
        style,
      ]}
      pointerEvents="none"
    >
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
      />
      <LinearGradient
        colors={[
          "rgba(7,5,13,0.6)",
          "transparent",
          "rgba(7,5,13,0.35)",
          fadeTo,
        ]}
        locations={[0, 0.25, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
