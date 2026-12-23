import type { MetadataRoute } from "next";
import { SITE_PUBLIC, SITE_URL } from "@/lib/site";

// Stranice samo za prijavljene i tehničke adrese se nikad ne indeksiraju.
const PRIVATE = [
  "/admin",
  "/api/",
  "/auth/",
  "/moj-profil",
  "/moji-oglasi",
  "/obavestenja",
  "/omiljeno",
  "/poruke",
  "/prodaj",
  "/recenzija/",
  "/sacuvane-pretrage",
  "/pretraga",
];

export default function robots(): MetadataRoute.Robots {
  if (!SITE_PUBLIC) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: PRIVATE },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
