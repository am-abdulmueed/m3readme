import { describe, expect, it } from "vitest";
import { defaults } from "../render";
import { DEMO, profileFiles } from "./data";

describe("profile export", () => {
  it("writes profile.json as parseable JSON", () => {
    const files = profileFiles(defaults("preview-user"), DEMO, null);

    expect(() => JSON.parse(files["profile.json"])).not.toThrow();
    expect(files["profile.json"].endsWith("\n")).toBe(true);
  });

  it("enables GitHub Pages when configuring the exported website workflow", () => {
    const workflow = profileFiles(defaults("preview-user"), DEMO, null)[".github/workflows/pages.yml"];

    expect(workflow).toContain("      - uses: actions/configure-pages@v5\n        with:\n          enablement: true");
  });
});
