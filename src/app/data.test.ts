import { describe, expect, it } from "vitest";
import { defaults } from "../render";
import { buildPreviewPage, DEMO, profileFiles } from "./data";

describe("exported webpage", () => {
  const config = defaults("preview-user", "en");

  it("mirrors the in-app paper layout and ships without a theme control", () => {
    const files = profileFiles(config, DEMO, null);
    const html = files["index.html"];

    expect(html).not.toContain("theme-toggle");
    expect(html).not.toContain('addEventListener("click"');
    expect(html).toContain('name="viewport" content="width=device-width, initial-scale=1"');
    expect(html).toContain('class="profile-block project-grid"');
    expect(html).toContain('class="profile-row row-card"');
    expect(html).toContain('class="row-art" style="width:');
    expect(html).toContain(".project-grid { display: flex; flex-wrap: wrap; justify-content: center; gap: 16px 2%; }");
    expect(html).toContain(".project-link { display: block; width: 49%; min-width: 0; }");
    expect(html).toContain(".profile-row.row-card { flex-wrap: nowrap; gap: 0; }");
    expect(html).not.toContain("@media (max-width: 600px)");
    expect(html).not.toContain('class="row-art row-art-mobile"');
    expect(files["README.md"]).toContain('<div align="center">');
    expect(files["assets/social-simple-1-light.svg"]).toBeUndefined();
  });

  it("embeds rendered assets for the live iframe preview", () => {
    const html = buildPreviewPage(config, DEMO, null);
    const darkHtml = buildPreviewPage(config, DEMO, null, "dark");

    expect(html).toContain("data:image/svg+xml;charset=utf-8,");
    expect(html).not.toMatch(/(?:src|srcset)="assets\/[^"]+/);
    expect(darkHtml).toContain('<body data-theme="dark">');
    expect(darkHtml).toContain('const mode = "dark";');
  });
});