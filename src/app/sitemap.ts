import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog";
import { CATEGORIES } from "@/lib/categories";
import { HELP, HELP_SECTIONS, articleHref } from "@/lib/help";
import { listingHref } from "@/lib/listings/params";
import { getListings } from "@/lib/listings/query";
import { SITE_PUBLIC, SITE_URL } from "@/lib/site";

export const revalidate = 3600;

const STATIC = ["/", "/o-nama", "/blog", "/pomoc", "/kontakt", "/saradnja", "/uslovi-koriscenja", "/privatnost", "/kolacici"];

// Mapa sajta za pretraživače: stalne stranice, kategorije, blog, pomoć, aktivni oglasi i prodavci.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!SITE_PUBLIC) return [];
  const url = (path: string) => `${SITE_URL}${path === "/" ? "" : path}`;
  const entries: MetadataRoute.Sitemap = STATIC.map((p) => ({ url: url(p) }));

  for (const c of CATEGORIES) {
    entries.push({ url: url(`/${c.slug}`), changeFrequency: "daily" });
    for (const s of c.subcategories) entries.push({ url: url(`/${c.slug}/${s.slug}`), changeFrequency: "daily" });
  }
  for (const p of BLOG_POSTS) entries.push({ url: url(`/blog/${p.slug}`), lastModified: p.date });
  for (const s of HELP_SECTIONS) {
    entries.push({ url: url(`/pomoc/${s.key}`) });
    for (const t of HELP[s.key]) for (const a of t.articles) entries.push({ url: url(articleHref(s.key, a.slug)) });
  }

  // Svi dostupni oglasi (getListings ide po stranicama od 20, pa se ovde uzimaju sve stranice).
  const sellers = new Set<string>();
  for (let page = 1; ; page++) {
    const res = await getListings({ page });
    for (const l of res.items) {
      if (l.placeholder) continue;
      entries.push({ url: url(listingHref(l)), lastModified: l.updated_at ?? l.created_at });
      sellers.add(l.seller.username);
    }
    if (page >= res.pageCount) break;
  }
  for (const u of sellers) entries.push({ url: url(`/prodavac/${u}`) });
  return entries;
}
