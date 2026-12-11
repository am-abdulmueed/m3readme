export type BlockId = "hero" | "about" | "stack" | "projects" | "stats" | "streak" | "socials" | "wave" | "buttons" | "support" | "quote";
export type ShapeName = "cookie" | "cookie12" | "clover" | "sunny" | "flower" | "pill" | "soft" | "gem" | "star" | "burst" | "daisy" | "blob" | "squircle" | "ripple";
export type SchemeName = "tonalSpot" | "vibrant" | "expressive" | "fidelity" | "monochrome" | "neutral" | "rainbow";
export type WaveStyle = "wave" | "zigzag" | "steps" | "arcs" | "dots" | "braid";
export type SiteTemplate = "classic" | "material" | "minimal" | "terminal" | "editorial" | "neon" | "glass" | "soft";
export type AnalyticsProvider = "none" | "goatcounter" | "plausible" | "umami" | "ga";
export type BlogSource = "none" | "devto" | "rss";

export interface Item {
  icon: string;
  label: string;
}

export interface LinkButton extends Item {
  url: string;
  style: "filled" | "tonal";
}

export interface Social {
  icon: string;
  url: string;
}

export interface Override {
  text?: string;
  icon?: string;
  shape?: ShapeName;
}

export interface SiteConfig {
  /** Build the multi page website. When false only the legacy single page index.html is written. */
  enabled: boolean;
  template: SiteTemplate;
  pages: { about: boolean; projects: boolean; blog: boolean; contact: boolean };
  /** Custom domain such as example.com. Written to CNAME. */
  domain: string;
  /** Extra HTML placed on the home page, before the footer. */
  customHtml: string;
  customCss: string;
  blog: { source: BlogSource; value: string; limit: number };
  /** A form endpoint (Formspree, Web3Forms, Getform...) and or a public email address. */
  contact: { email: string; endpoint: string };
  analytics: { provider: AnalyticsProvider; id: string; host: string };
  /** Advanced SEO overrides. Empty values fall back to generated defaults. */
  seo: {
    title: string;
    description: string;
    keywords: string;
    twitter: string;
  };
}

export interface Config {
  version: 1;
  login: string;
  seed: string;
  seedFromAvatar?: boolean;
  scheme: SchemeName;
  motion: boolean;
  iconFill?: boolean;
  order: BlockId[];
  hidden: BlockId[];
  hero: {
    greeting: string;
    name: string;
    subtitle: string;
    typing: boolean;
    avatarShape?: ShapeName;
    chips: Item[];
  };
  about: { title: string; items: Item[] };
  stack: { title: string; groups: { title: string; items: Item[] }[] };
  projects: {
    source: "pinned" | "manual";
    repos: string[];
    overrides: Record<string, Override>;
    empty: string;
    fork: string;
  };
  stats: {
    title: string;
    stars: string;
    contributions: string;
    repos: string;
    followers: string;
    calendar: string;
    weekdays: string;
    languages: string;
    showLanguages: boolean;
  };
  streak: { title: string; current: string; longest: string; days: string };
  wave: { style: WaveStyle };
  socials: {
    items: Social[];
    variant: "icon" | "chip";
    fill: "tonal" | "filled" | "outlined" | "brand";
    shape?: ShapeName;
    card?: boolean;
  };
  buttons: { items: LinkButton[]; card?: boolean };
  support: { title: string; items: LinkButton[] };
  quote: { text: string; author: string; icon?: string };
  site?: SiteConfig;
}

export interface Post {
  title: string;
  url: string;
  date: string;
  summary: string;
  /** Sanitised article HTML from the feed. Rendered on the in-site post page. */
  content?: string;
}

export interface Repo {
  name: string;
  url: string;
  text: string;
  fork: boolean;
  stars: number;
  language: string | null;
  topics: string[];
}

export interface Day {
  c: number;
  day: number;
  today?: boolean;
}

export interface Data {
  stars: number;
  contributions: number;
  repos: number;
  followers: number;
  languages: [string, number][];
  days: (Day | null)[][];
  streak: { current: number; longest: number };
  pins: Repo[];
  all: Repo[];
  blog?: Post[];
}

export interface Icons {
  symbol: Record<string, string>;
  brand: Record<string, { t: string; d: string; c?: string }>;
}

export type Palette = Record<string, string>;
