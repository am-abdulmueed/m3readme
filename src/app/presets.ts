import type { BlockId, Config } from "../render";

const ALL: BlockId[] = ["hero", "socials", "about", "stack", "projects", "stats", "streak", "wave", "buttons", "support", "quote"];

export const PRESETS: Record<"full" | "minimal" | "showcase" | "numbers" | "supporter" | "creative", BlockId[]> = {
  full: ALL,
  minimal: ["hero", "socials", "about", "wave"],
  showcase: ["hero", "socials", "projects", "stack", "wave", "buttons"],
  numbers: ["hero", "socials", "stats", "streak", "wave"],
  supporter: ["hero", "socials", "support", "buttons", "wave"],
  creative: ["hero", "quote", "socials", "about", "stack", "wave", "buttons"],
};

export type PresetId = keyof typeof PRESETS;

export function applyPreset(c: Config, id: PresetId): Config {
  const shown = PRESETS[id];
  return { ...c, order: [...shown, ...ALL.filter((b) => !shown.includes(b))], hidden: ALL.filter((b) => !shown.includes(b)) };
}

export function activePreset(c: Config): PresetId | null {
  const shown = c.order.filter((b) => !c.hidden.includes(b)).join();
  return (Object.keys(PRESETS) as PresetId[]).find((k) => PRESETS[k].join() === shown) ?? null;
}

// Colour themes. A theme is only a seed colour and a Material scheme, so it works for the README and the website alike.
export const THEMES = {
  ocean: { seed: "#2BB3C0", scheme: "tonalSpot" },
  sunset: { seed: "#FF8A3D", scheme: "vibrant" },
  forest: { seed: "#3DAA6B", scheme: "tonalSpot" },
  lavender: { seed: "#B36CFF", scheme: "expressive" },
  rose: { seed: "#FF3D71", scheme: "tonalSpot" },
  midnight: { seed: "#4C6FFF", scheme: "fidelity" },
  sand: { seed: "#C9A800", scheme: "neutral" },
  mono: { seed: "#5C7CFF", scheme: "monochrome" },
} as const;

export type ThemeId = keyof typeof THEMES;

export function applyTheme(c: Config, id: ThemeId): Config {
  return { ...c, seed: THEMES[id].seed, scheme: THEMES[id].scheme, seedFromAvatar: false };
}

export function activeTheme(c: Config): ThemeId | null {
  return (Object.keys(THEMES) as ThemeId[]).find((k) => THEMES[k].seed === c.seed.toUpperCase() && THEMES[k].scheme === c.scheme) ?? null;
}
