// "Obsidian & Silver": the same colours, radii and typeface as the website (src/app/globals.css).
export const C = {
  bg: "#05070f",
  surface: "#0b0e17",
  surface2: "#12161f",
  panelTop: "#101114",
  panelBottom: "#0b0c0e",
  ink: "#ececef",
  muted: "#9a9da6",
  line: "rgba(255,255,255,0.09)",
  lineStrong: "rgba(255,255,255,0.18)",
  soft: "rgba(255,255,255,0.05)",
  accent: "#e4e6ea",
  onAccent: "#0a0a0b",
  green: "#6ee7b7",
  amber: "#fcd34d",
  red: "#fca5a5",
  blue: "#7dd3fc",
} as const;
export const SILVER = ["#f6f7f9", "#cfd2d8"] as const;
export const R = { sm: 8, md: 12, lg: 16, xl: 20 } as const;
export const F = { regular: "Geist_400Regular", medium: "Geist_500Medium", semi: "Geist_600SemiBold", bold: "Geist_700Bold" } as const;
export type Tone = "neutral" | "good" | "warn" | "info" | "bad";
export const TONES: Record<Tone, { fg: string; bg: string; line: string }> = {
  neutral: { fg: C.ink, bg: C.soft, line: C.line },
  good: { fg: C.green, bg: "rgba(52,211,153,0.1)", line: "rgba(52,211,153,0.22)" },
  warn: { fg: C.amber, bg: "rgba(251,191,36,0.1)", line: "rgba(251,191,36,0.22)" },
  info: { fg: C.blue, bg: "rgba(125,211,252,0.1)", line: "rgba(125,211,252,0.22)" },
  bad: { fg: C.red, bg: "rgba(248,113,113,0.1)", line: "rgba(248,113,113,0.25)" },
};
