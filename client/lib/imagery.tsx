import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import type { DivineImage } from "@/constants/divine";

export type ImageryStyle = "classic" | "modern";

const KEY = "@shiva_imagery_style";
const TALL = 1456 / 816;

const CLASSIC_SESSION = [
  require("../assets/shiva-bg-01.png"),
  require("../assets/shiva-bg-02.png"),
  require("../assets/shiva-bg-03.png"),
  require("../assets/shiva-bg-04.png"),
  require("../assets/shiva-bg-05.png"),
  require("../assets/shiva-bg-06.png"),
  require("../assets/shiva-bg-07.png"),
  require("../assets/shiva-bg-08.png"),
  require("../assets/shiva-bg-09.png"),
  require("../assets/shiva-bg-10.png"),
  require("../assets/shiva-bg-11.png"),
  require("../assets/shiva-bg-12.png"),
  require("../assets/shiva-bg-13.png"),
  require("../assets/shiva-bg-14.png"),
  require("../assets/shiva-bg-15.png"),
].map(
  (source, i): DivineImage => ({
    source,
    aspect: i >= 1 && i <= 3 ? 1448 / 1086 : 1.5,
  }),
);

const MODERN_SESSION = [
  require("../assets/art/modern-01.jpg"),
  require("../assets/art/modern-02.jpg"),
  require("../assets/art/modern-03.jpg"),
  require("../assets/art/modern-04.jpg"),
  require("../assets/art/modern-05.jpg"),
  require("../assets/art/modern-06.jpg"),
].map((source): DivineImage => ({ source, aspect: TALL }));

export const IMAGERY: Record<
  ImageryStyle,
  { hero: DivineImage; session: DivineImage[] }
> = {
  classic: {
    hero: {
      source: require("../assets/shiva-cosmic-splash.png"),
      aspect: 1448 / 1086,
    },
    session: CLASSIC_SESSION,
  },
  modern: {
    hero: MODERN_SESSION[0],
    session: MODERN_SESSION,
  },
};

interface ImageryContextValue {
  style: ImageryStyle;
  setStyle: (s: ImageryStyle) => void;
  hero: DivineImage;
  session: DivineImage[];
}

const ImageryContext = createContext<ImageryContextValue>({
  style: "classic",
  setStyle: () => {},
  ...IMAGERY.classic,
});

/** Classic Shiva art, or Mazi's modern-day renderings of Shiva, chosen in Settings. */
export function ImageryProvider({ children }: { children: React.ReactNode }) {
  const [style, setStyleState] = useState<ImageryStyle>("classic");

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v === "modern" || v === "classic") setStyleState(v);
      })
      .catch(() => {});
  }, []);

  const setStyle = useCallback((s: ImageryStyle) => {
    setStyleState(s);
    AsyncStorage.setItem(KEY, s).catch(() => {});
  }, []);

  return (
    <ImageryContext.Provider value={{ style, setStyle, ...IMAGERY[style] }}>
      {children}
    </ImageryContext.Provider>
  );
}

export function useImagery() {
  return useContext(ImageryContext);
}
