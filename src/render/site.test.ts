import { describe, expect, it } from "vitest";
import { analyticsSnippet, defaults, parseFeed, fromDevTo, readme, render, siteFiles, siteOf, stripRisky, RAW_TEXT, TEXT_KEY_COUNT, type Data, type Icons } from "./index";

const data: Data = { stars: 3, contributions: 10, repos: 2, followers: 1, languages: [["TypeScript", 10]], days: [], streak: { current: 1, longest: 2 }, pins: [{ name: "app", url: "https://github.com/a/app", text: "An app", fork: false, stars: 2, language: "TypeScript", topics: [] }], all: [] };
const g = "M0 0h10v10H0z";
const icons: Icons = { symbol: { mail: g, code: g, person: g, location_on: g }, brand: { telegram: { t: "Telegram", d: g } } };

function build(patch: object = {}) {
  const c = defaults("alice");
  c.site = { ...c.site!, ...patch } as any;
  const files = render(c, data, icons, null);
  return siteFiles({ c, d: data, icons, readme: readme(c, data, files) });
}

describe("site", () => {
  it("writes the pages that are switched on", () => {
    const f = build();
    expect(Object.keys(f)).toEqual(expect.arrayContaining(["index.html", "about.html", "projects.html", "contact.html", "sitemap.xml", "robots.txt", "404.html"]));
    expect(f["blog.html"]).toBeUndefined();
  });
  it("is empty for configs without a site block", () => {
    const c = defaults("alice");
    delete c.site;
    expect(siteOf(c).enabled).toBe(false);
    expect(siteFiles({ c, d: data, icons, readme: "" })).toEqual({});
  });
  it("writes CNAME only for a valid domain", () => {
    expect(build({ domain: "https://Example.com/x" })["CNAME"]).toBe("example.com\n");
    expect(build({ domain: "not a domain" })["CNAME"]).toBeUndefined();
  });
  it("escapes user text and keeps custom html on the home page", () => {
    const c = defaults("alice");
    c.hero.name = "<b>x</b>";
    c.site = { ...c.site!, customHtml: "<p id=mine>hi</p>" };
    const f = siteFiles({ c, d: data, icons, readme: "" });
    expect(f["index.html"]).not.toContain("<b>x</b>");
    expect(f["index.html"]).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(f["index.html"]).toContain("<p id=mine>hi</p>");
    expect(f["about.html"]).not.toContain("id=mine");
  });
  it("rejects javascript links and non-https form endpoints", () => {
    const c = defaults("alice");
    c.socials.items = [{ icon: "brand:telegram", url: "javascript:alert(1)" }];
    c.site = { ...c.site!, contact: { email: "", endpoint: "http://evil.test/" } };
    const f = siteFiles({ c, d: data, icons, readme: "" });
    expect(f["index.html"]).not.toContain("javascript:");
    expect(f["contact.html"]).not.toContain("<form");
  });
  it("shows posts on the blog page", () => {
    const c = defaults("alice");
    c.site = { ...c.site!, pages: { ...c.site!.pages, blog: true }, blog: { source: "devto", value: "alice", limit: 6 } };
    const f = siteFiles({ c, d: { ...data, blog: [{ title: "Hello", url: "https://dev.to/a/hello", date: "2026-01-02", summary: "s" }] }, icons, readme: "" });
    expect(f["blog.html"]).toContain("Hello");
  });
  it("keeps a text for every key", () => {
    expect(RAW_TEXT.length).toBe(TEXT_KEY_COUNT);
  });
  it("validates analytics ids", () => {
    expect(analyticsSnippet({ provider: "goatcounter", id: 'x"><script>', host: "" })).toBe("");
    expect(analyticsSnippet({ provider: "ga", id: "G-ABCD1234", host: "" })).toContain("G-ABCD1234");
  });
  it("drops risky fields from shared configs", () => {
    const c = defaults("a");
    c.site = { ...c.site!, customHtml: "<script>1</script>", domain: "evil.com", analytics: { provider: "ga", id: "G-ABCD1234", host: "" } };
    const s = stripRisky(c).site!;
    expect(s.customHtml).toBe("");
    expect(s.domain).toBe("");
    expect(s.analytics.provider).toBe("none");
  });
});

describe("blog feeds", () => {
  it("reads RSS with CDATA", () => {
    const xml = `<rss><channel><item><title><![CDATA[Hi &amp; bye]]></title><link>https://x.test/p</link><pubDate>Tue, 03 Feb 2026 10:00:00 GMT</pubDate><description><![CDATA[<p>Body text</p>]]></description></item></channel></rss>`;
    expect(parseFeed(xml)).toEqual([{ title: "Hi & bye", url: "https://x.test/p", date: "2026-02-03", summary: "Body text", content: "<p>Body text</p>" }]);
  });
  it("reads Atom and skips unsafe links", () => {
    const xml = `<feed><entry><title>A</title><link href="https://x.test/a" rel="alternate"/><updated>2026-01-01T00:00:00Z</updated></entry><entry><title>B</title><link href="javascript:1"/></entry></feed>`;
    expect(parseFeed(xml).map((p) => p.title)).toEqual(["A"]);
  });
  it("reads dev.to", () => {
    expect(fromDevTo([{ title: "T", url: "https://dev.to/t", description: "d", published_at: "2026-03-04T00:00:00Z" }])[0].date).toBe("2026-03-04");
  });
});
