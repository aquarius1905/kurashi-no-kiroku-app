import { useColorScheme } from "react-native";

const light = {
  bg: "#f6f5f1",
  card: "#ffffff",
  fg: "#26251f",
  sub: "#6b685e",
  line: "#dedbd1",
  accent: "#28705a",
  onAccent: "#ffffff",
  late: "#b3401f",
};

export type Colors = typeof light;

const dark: Colors = {
  bg: "#1b1c1a",
  card: "#272826",
  fg: "#eeece4",
  sub: "#a9a69b",
  line: "#3d3e3a",
  accent: "#7cc7ad",
  onAccent: "#12241d",
  late: "#ff9a78",
};

export const useColors = () => (useColorScheme() === "dark" ? dark : light);
