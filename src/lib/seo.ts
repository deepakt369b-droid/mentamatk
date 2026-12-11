export function pageMeta(
  title: string,
  description: string,
  extra: { type?: string; image?: string | null } = {},
) {
  const meta: Array<Record<string, string>> = [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: extra.type ?? "website" },
    { property: "og:locale", content: "en_AE" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
  ];
  if (extra.image && extra.image.startsWith("https://")) {
    meta.push(
      { property: "og:image", content: extra.image },
      { name: "twitter:image", content: extra.image },
    );
  }
  return meta;
}
