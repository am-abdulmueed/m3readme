import type { Post, SiteConfig } from "./types";

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“" };

function decode(s: string) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
}

function plain(s: string, max = 200) {
  const text = decode(
    s
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
  const clean = text.replace(/<[^>]*>/g, "").trim();
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + "…" : clean;
}

function tag(block: string, name: string) {
  const m = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i").exec(block);
  return m ? m[1] : "";
}

/** Removes anything that can run code or break the layout before the article is put on a page. */
export function sanitizeArticle(html: string) {
  let out = html.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<!--[\s\S]*?-->/g, "");
  out = out.replace(/<(script|style|iframe|object|embed|form|noscript|template|link|meta|base)\b[\s\S]*?(<\/\1\s*>|$)/gi, "");
  out = out.replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  out = out.replace(/\sstyle\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  out = out.replace(/\s(href|src|xlink:href)\s*=\s*("|')?\s*(?:javascript|vbscript|data):[^"'\s>]*("|')?/gi, "");
  const body = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(out);
  if (body) out = body[1];
  return decode(out.trim()).slice(0, 60000);
}

/** The file name of the in-site copy of a post, taken from its URL or title. */
export function postSlug(p: Post) {
  let last = "";
  try {
    last = new URL(p.url).pathname.replace(/\/+$/, "").split("/").filter(Boolean).pop() ?? "";
  } catch {}
  const base = last || p.title;
  return base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "post";
}

function safeUrl(u: string) {
  try {
    const url = new URL(decode(u.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").trim()));
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function iso(s: string) {
  const t = Date.parse(plain(s, 64));
  return Number.isNaN(t) ? "" : new Date(t).toISOString().slice(0, 10);
}

/** Minimal RSS 2.0 and Atom reader. It does not need a DOM, so it also runs in the GitHub Action. */
export function parseFeed(xml: string, limit = 6): Post[] {
  const blocks = [...xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi)].map((m) => m[0]);
  const out: Post[] = [];
  for (const b of blocks) {
    const title = plain(tag(b, "title"), 140);
    let url = safeUrl(tag(b, "link"));
    if (!url) {
      const alt = /<link\b[^>]*\bhref="([^"]+)"[^>]*>/i.exec(b);
      if (alt) url = safeUrl(alt[1]);
    }
    if (!title || !url) continue;
    const date = iso(tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date"));
    const summary = plain(tag(b, "description") || tag(b, "summary") || tag(b, "content:encoded") || tag(b, "content"), 180);
    const content = sanitizeArticle(tag(b, "content:encoded") || tag(b, "content") || tag(b, "description") || tag(b, "summary"));
    out.push({ title, url, date, summary, content });
    if (out.length >= limit) break;
  }
  return out;
}

export function fromDevTo(json: unknown, limit = 6): Post[] {
  if (!Array.isArray(json)) return [];
  const out: Post[] = [];
  for (const a of json) {
    if (!a || typeof a !== "object") continue;
    const r = a as Record<string, unknown>;
    const url = safeUrl(String(r.url ?? ""));
    const title = plain(String(r.title ?? ""), 140);
    if (!url || !title) continue;
    out.push({ title, url, date: iso(String(r.published_at ?? r.published_timestamp ?? "")), summary: plain(String(r.description ?? ""), 180) });
    if (out.length >= limit) break;
  }
  return out;
}

export function blogLimit(site: Pick<SiteConfig, "blog">) {
  return Math.min(12, Math.max(1, Math.round(site.blog.limit) || 6));
}

/** Fetches the posts for the configured source. Never throws: a failure returns null so the caller can keep the cached posts. */
export async function fetchPosts(site: Pick<SiteConfig, "blog">, fetcher: typeof fetch = fetch): Promise<Post[] | null> {
  const { source, value } = site.blog;
  const limit = blogLimit(site);
  const v = value.trim();
  if (source === "none" || !v) return null;
  const signal = typeof AbortSignal !== "undefined" && "timeout" in AbortSignal ? AbortSignal.timeout(15000) : undefined;
  try {
    if (source === "devto") {
      if (!/^[A-Za-z0-9_.-]{1,40}$/.test(v)) return null;
      const r = await fetcher(`https://dev.to/api/articles?username=${encodeURIComponent(v)}&per_page=${limit}`, { signal });
      if (!r.ok) return null;
      return fromDevTo(await r.json(), limit);
    }
    const url = safeUrl(v);
    if (!url.startsWith("https://")) return null;
    const r = await fetcher(url, { signal, headers: { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" } });
    if (!r.ok) return null;
    return parseFeed(await r.text(), limit);
  } catch {
    return null;
  }
}
