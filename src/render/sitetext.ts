import type { AnalyticsProvider, BlogSource, Config, SiteConfig, SiteTemplate } from "./types";

export const SITE_TEMPLATES: SiteTemplate[] = ["material", "minimal", "editorial", "glass", "soft", "neon", "terminal", "classic"];

const KEYS = [
  "home", "about", "projects", "blog", "contact",
  "latestPosts", "allProjects", "allPosts", "readOriginal", "noPosts", "noProjects",
  "stack", "name", "email", "message", "send", "orEmail",
  "theme", "skip", "menu", "stars", "fork", "contactLead", "builtWith", "notFound",
  "back", "present", "links", "activity",
] as const;

export type SiteText = Record<(typeof KEYS)[number], string>;

const EN = ["Home", "About", "Projects", "Blog", "Contact", "Latest posts", "All repositories", "All posts", "Read on the original site", "Posts will appear here after the next automatic update.", "No projects yet.", "Tech stack", "Your name", "Your email", "Message", "Send message", "Or write directly to", "Toggle theme", "Skip to content", "Menu", "stars", "Fork", "Have a project, a question or just want to say hi? Send a message.", "Designed by M3Readme", "Page not found", "Back to home", "Present", "Links", "Activity"];

export function siteText(): SiteText {
  return Object.fromEntries(KEYS.map((k, i) => [k, EN[i] ?? ""])) as SiteText;
}

export const TEXT_KEY_COUNT = KEYS.length;
export const RAW_TEXT = EN;

// Defaults and validation
export function siteDefaults(): SiteConfig {
  return {
    enabled: true,
    template: "material",
    pages: { about: true, projects: true, blog: false, contact: true },
    domain: "",
    customHtml: "",
    customCss: "",
    blog: { source: "none", value: "", limit: 6 },
    contact: { email: "", endpoint: "" },
    analytics: { provider: "none", id: "", host: "" },
    seo: { title: "", description: "", keywords: "", twitter: "" },
  };
}

const TEMPLATES = new Set<string>(SITE_TEMPLATES);
const PROVIDERS = new Set<string>(["none", "goatcounter", "plausible", "umami", "ga"]);
const SOURCES = new Set<string>(["none", "devto", "rss"]);

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const bool = (v: unknown, d: boolean) => (typeof v === "boolean" ? v : d);

export function cleanDomain(v: string) {
  const d = v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  return /^(?=.{4,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(d) ? d : "";
}

export function cleanHttps(v: string) {
  try {
    const u = new URL(v.trim());
    return u.protocol === "https:" && !u.username && !u.password ? u.href : "";
  } catch {
    return "";
  }
}

export function cleanEmail(v: string) {
  const e = v.trim();
  return /^[^\s@<>"'`]{1,64}@[^\s@<>"'`]{1,190}\.[^\s@<>"'`]{2,24}$/.test(e) ? e : "";
}

/** Fills the missing parts of a stored site config and clamps every value. Always safe to call on untrusted input. */
export function siteOf(c: Pick<Config, "site">): SiteConfig {
  const base = siteDefaults();
  const s = (c.site && typeof c.site === "object" ? c.site : {}) as Partial<SiteConfig>;
  const pages = (s.pages ?? {}) as Partial<SiteConfig["pages"]>;
  const blog = (s.blog ?? {}) as Partial<SiteConfig["blog"]>;
  const contact = (s.contact ?? {}) as Partial<SiteConfig["contact"]>;
  const an = (s.analytics ?? {}) as Partial<SiteConfig["analytics"]>;
  const seo = (s.seo ?? {}) as Partial<SiteConfig["seo"]>;
  return {
    // A config saved before the website existed has no site block. It keeps the simple one-page site until the owner turns it on.
    enabled: c.site ? bool(s.enabled, false) : false,
    template: TEMPLATES.has(s.template as string) ? (s.template as SiteTemplate) : base.template,
    pages: {
      about: bool(pages.about, base.pages.about),
      projects: bool(pages.projects, base.pages.projects),
      blog: bool(pages.blog, base.pages.blog),
      contact: bool(pages.contact, base.pages.contact),
    },
    domain: str(s.domain, 253),
    customHtml: str(s.customHtml, 20000),
    customCss: str(s.customCss, 20000),
    blog: {
      source: SOURCES.has(blog.source as string) ? (blog.source as BlogSource) : "none",
      value: str(blog.value, 300),
      limit: Math.min(12, Math.max(1, Math.round(Number(blog.limit)) || 6)),
    },
    contact: { email: str(contact.email, 254), endpoint: str(contact.endpoint, 300) },
    analytics: {
      provider: PROVIDERS.has(an.provider as string) ? (an.provider as AnalyticsProvider) : "none",
      id: str(an.id, 80),
      host: str(an.host, 200),
    },
    seo: {
      title: str(seo.title, 120),
      description: str(seo.description, 320),
      keywords: str(seo.keywords, 300),
      twitter: str(seo.twitter, 40).replace(/^@/, ""),
    },
  };
}

/** A shared link or remix can come from anybody. Everything that injects code or sends data to a third party is dropped. */
export function stripRisky(c: Config): Config {
  if (!c.site) return c;
  const s = siteOf(c);
  return {
    ...c,
    site: {
      ...s,
      customHtml: "",
      customCss: "",
      domain: "",
      contact: { email: "", endpoint: "" },
      analytics: { provider: "none", id: "", host: "" },
      blog: { ...s.blog, source: "none", value: "" },
    },
  };
}

/** Validates the analytics settings and returns the snippet to place in the head, or an empty string. */
export function analyticsSnippet(a: SiteConfig["analytics"]) {
  const id = a.id.trim();
  if (a.provider === "goatcounter" && /^[a-z0-9-]{1,40}$/i.test(id)) {
    return `<script data-goatcounter="https://${id}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`;
  }
  if (a.provider === "plausible" && cleanDomain(id)) {
    return `<script defer data-domain="${cleanDomain(id)}" src="https://plausible.io/js/script.js"></script>`;
  }
  if (a.provider === "umami" && /^[a-z0-9-]{8,64}$/i.test(id)) {
    const host = cleanHttps(a.host || "https://cloud.umami.is");
    if (host) return `<script defer src="${new URL("script.js", host.endsWith("/") ? host : host + "/").href.replace(/"/g, "")}" data-website-id="${id}"></script>`;
  }
  if (a.provider === "ga" && /^G-[A-Z0-9]{4,16}$/.test(id)) {
    return `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${id}");</script>`;
  }
  return "";
}

/** The page where the owner can read the numbers. */
export function analyticsDashboard(a: SiteConfig["analytics"]) {
  const id = a.id.trim();
  if (a.provider === "goatcounter" && /^[a-z0-9-]{1,40}$/i.test(id)) return `https://${id}.goatcounter.com/`;
  if (a.provider === "plausible" && cleanDomain(id)) return `https://plausible.io/${cleanDomain(id)}`;
  if (a.provider === "umami") return cleanHttps(a.host || "https://cloud.umami.is");
  if (a.provider === "ga") return "https://analytics.google.com/";
  return "";
}
