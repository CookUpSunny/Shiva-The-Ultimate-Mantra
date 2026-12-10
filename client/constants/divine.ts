// Visual language for the divine redesign: night-temple darkness, molten gold,
// and a faint violet cosmos behind it.
export const Divine = {
  night: "#07050D",
  nightSoft: "#0E0A18",
  ink: "#120B1F",
  gold: "#F2C26B",
  goldBright: "#FFE3A3",
  goldDeep: "#B9852F",
  ember: "#FF9A3C",
  violet: "#7C5CFF",
  text: "#FFF6E6",
  textSoft: "rgba(255, 240, 215, 0.72)",
  textFaint: "rgba(255, 240, 215, 0.48)",
  hairline: "rgba(242, 194, 107, 0.28)",
  glass: "rgba(255, 236, 200, 0.07)",
  glassStrong: "rgba(255, 236, 200, 0.12)",
};

export const DivineFonts = {
  display: "Cinzel_700Bold",
  displayRegular: "Cinzel_400Regular",
  body: "Quicksand_500Medium",
  bodyBold: "Quicksand_600SemiBold",
};

// Swap these for Mazi's art when it arrives: every screen reads from here.
// aspect = height / width of the image file, so it can be fitted without crops.
export const DivineArt = {
  door: { source: require("../assets/art/door-blue-orange.jpg"), aspect: 1456 / 816 },
  doorModern: { source: require("../assets/art/door-teal-red.jpg"), aspect: 1456 / 816 },
  templeHall: { source: require("../assets/art/temple-hall-blue.jpg"), aspect: 1456 / 816 },
  shivaDoorway: { source: require("../assets/art/shiva-doorway.jpg"), aspect: 1456 / 816 },
  hero: {
    source: require("../assets/shiva-cosmic-splash.png"),
    aspect: 1448 / 1086,
  },
  session: {
    source: require("../assets/shiva-bg-01.png"),
    aspect: 1537 / 1023,
  },
};

export type DivineImage = { source: number; aspect: number };
