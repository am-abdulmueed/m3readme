import { describe, expect, it } from "vitest";
import { defaults, palette, readme, render, REPO_URL, SITE_URL, slug, streakOf, usedIcons, type Data, type Icons } from "./index";

const data: Data = {
  stars: 3,
  contributions: 10,
  repos: 2,
  followers: 1,
  languages: [["TypeScript", 10]],
  days: [Array(7).fill(null), Array(7).fill(null), Array(7).fill(null)],
  streak: { current: 1, longest: 2 },
  pins: [],
  all: [],
};

const glyph = "M0 0h10v10H0z";
const icons: Icons = {
  symbol: { volunteer_activism: glyph, person: glyph, code: glyph, monitoring: glyph, star: glyph, location_on: glyph },
  brand: {
    kofi: { t: "Ko-fi", d: glyph },
    githubsponsors: { t: "GitHub Sponsors", d: glyph },
    telegram: { t: "Telegram", d: glyph },
    discord: { t: "Discord", d: glyph },
    x: { t: "X", d: glyph },
  },
};

describe("streakOf", () => {
  it("counts the longest and current run", () => {
    expect(streakOf([1, 1, 0, 1, 1, 1])).toEqual({ current: 3, longest: 3 });
  });

  it("ignores a trailing zero for the current streak when today is included", () => {
    expect(streakOf([1, 1, 1, 0])).toEqual({ current: 3, longest: 3 });
  });

  it("handles an empty history", () => {
    expect(streakOf([])).toEqual({ current: 0, longest: 0 });
  });
});

describe("slug", () => {
  it("lowercases and joins words", () => {
    expect(slug("My Repo!")).toBe("my-repo");
  });

  it("falls back for empty names", () => {
    expect(slug("***")).toBe("x");
  });
});

describe("defaults", () => {
  it("includes the support block in the order", () => {
    expect(defaults("am-abdulmueed").order).toContain("support");
  });

  it("seeds the support block with donation links", () => {
    const c = defaults("am-abdulmueed");
    expect(c.support.items.length).toBeGreaterThan(0);
    expect(c.support.items[0].icon).toBe("brand:kofi");
  });
});

describe("usedIcons", () => {
  it("collects the support section and button icons", () => {
    const names = usedIcons(defaults("am-abdulmueed"), data);
    expect(names).toContain("volunteer_activism");
    expect(names).toContain("brand:kofi");
    expect(names).toContain("brand:githubsponsors");
  });
});

describe("render", () => {
  it("emits a support card", () => {
    const c = defaults("am-abdulmueed");
    const files = render(c, data, icons, null, ["light"]);
    expect(files["assets/support-light.svg"]).toBeTruthy();
    expect(files["assets/support-light.svg"]).toContain(c.support.title);
  });

  it("points the credit link at the live site", () => {
    const c = defaults("am-abdulmueed");
    const files = render(c, data, icons, null, ["light"]);
    const md = readme(c, data, files);
    expect(md).toContain(SITE_URL);
    expect(SITE_URL).toBe("https://am-abdulmueed.me/m3readme");
    expect(REPO_URL).toBe("https://github.com/am-abdulmueed/M3Readme");
  });

  it("wraps the credit in a clickable link to the site", () => {
    const c = defaults("am-abdulmueed");
    const files = render(c, data, icons, null, ["light"]);
    expect(files["assets/credit-light.svg"]).toContain("Designed by M3Readme");
    const md = readme(c, data, files);
    expect(md).toContain(`<a href="${SITE_URL}?from=am-abdulmueed">`);
    expect(md).toContain('alt="Designed by M3Readme"');
  });

  it("writes the support image into the README when the block is visible", () => {
    const c = defaults("am-abdulmueed");
    const files = render(c, data, icons, null, ["light"]);
    const md = readme(c, data, files);
    expect(md).toContain("assets/support-light.svg");
  });
});

describe("palette", () => {
  it("supports the neutral and rainbow schemes", () => {
    expect(typeof palette("#FF5CA8", "neutral", false)["primary"]).toBe("string");
    expect(typeof palette("#FF5CA8", "rainbow", true)["primary"]).toBe("string");
  });
});
