import { describe, expect, it } from "vitest";
import { buildRootSitemap } from "./sitemaps";
import { getPublishedTools } from "@/lib/tools/access";
import { toAbsoluteUrl } from "./site";
import robots from "@/app/robots";

describe("buildRootSitemap", () => {
  it("lists every published tool directly and has unique page URLs", () => {
    const urls = buildRootSitemap().map(({ url }) => url);
    const unique = new Set(urls);
    expect(unique.size).toBe(urls.length);
    expect(unique.has(toAbsoluteUrl("/health-fitness-calculators/fitness/"))).toBe(false);
    expect(urls.some((url) => url.endsWith(".xml"))).toBe(false);
    for (const tool of getPublishedTools()) {
      expect(unique.has(toAbsoluteUrl(tool.path)), tool.path).toBe(true);
    }
  });

  it("advertises the root sitemap and allows rendering assets", () => {
    const { rules, sitemap } = robots();
    expect(sitemap).toBe(toAbsoluteUrl("/sitemap.xml"));
    expect(JSON.stringify(rules)).not.toContain("/_next/");
  });

  it("includes the converters hub", () => {
    const urls = buildRootSitemap().map((entry) => entry.url);
    expect(urls.some((url) => url.endsWith("/converters/"))).toBe(true);
  });
});
