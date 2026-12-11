import { describe, expect, it } from "vitest";
import { pageMeta } from "./seo";

describe("pageMeta", () => {
  it("returns title, description, and Open Graph tags", () => {
    const meta = pageMeta("Contact Méntämark", "Speak with a senior advisor.");

    const titles = meta.filter((m) => "title" in m);
    expect(titles).toHaveLength(1);
    expect(titles[0].title).toBe("Contact Méntämark");

    const descriptions = meta.filter((m) => m.name === "description");
    expect(descriptions).toHaveLength(1);
    expect(descriptions[0].content).toBe("Speak with a senior advisor.");

    const ogTitle = meta.filter((m) => m.property === "og:title");
    expect(ogTitle).toHaveLength(1);
    expect(ogTitle[0].content).toBe("Contact Méntämark");

    const ogType = meta.filter((m) => m.property === "og:type");
    expect(ogType).toHaveLength(1);
    expect(ogType[0].content).toBe("website");

    const ogLocale = meta.filter((m) => m.property === "og:locale");
    expect(ogLocale).toHaveLength(1);
    expect(ogLocale[0].content).toBe("en_AE");

    const twitterCard = meta.filter((m) => m.name === "twitter:card");
    expect(twitterCard).toHaveLength(1);
    expect(twitterCard[0].content).toBe("summary_large_image");
  });

  it("includes og:image and twitter:image when a https image is provided", () => {
    const meta = pageMeta("Title", "Desc", { image: "https://example.com/og.png" });

    const ogImage = meta.filter((m) => m.property === "og:image");
    expect(ogImage).toHaveLength(1);
    expect(ogImage[0].content).toBe("https://example.com/og.png");

    const twitterImage = meta.filter((m) => m.name === "twitter:image");
    expect(twitterImage).toHaveLength(1);
    expect(twitterImage[0].content).toBe("https://example.com/og.png");
  });

  it("omits images when no image or non-https image is provided", () => {
    const without = pageMeta("Title", "Desc");
    expect(without.filter((m) => m.property === "og:image")).toHaveLength(0);
    expect(without.filter((m) => m.name === "twitter:image")).toHaveLength(0);

    const withHttp = pageMeta("Title", "Desc", { image: "http://example.com/og.png" });
    expect(withHttp.filter((m) => m.property === "og:image")).toHaveLength(0);
  });
});
