import { BlogHomeSection } from "@/components/blog/BlogParts";
import { ProductCarousel } from "@/components/catalog/ProductCarousel";
import { CategoryTiles } from "@/components/home/CategoryTiles";
import { Hero } from "@/components/home/Hero";
import { PopularAuthors } from "@/components/home/PopularAuthors";
import { SellSteps } from "@/components/home/SellSteps";
import { BLOG_POSTS } from "@/lib/blog";
import { getPopularAuthorsFromDb } from "@/lib/listings/popularity";
import { ListingsUnavailableError } from "@/lib/listings/db";
import { getNewestListings, getTrendingListings } from "@/lib/listings/query";

// Kad oglasi ne mogu da se učitaju, početna radi i dalje, samo bez traka sa oglasima.
const orEmpty = (e: unknown) => {
  if (e instanceof ListingsUnavailableError) return [];
  throw e;
};

// Početna strana po Figmi (Homepage, 412:5089). Blog se prikazuje kad ima bar 4 bloga;
// newsletter iz dizajna dolazi posle MVP-a.
export default async function HomePage() {
  const [trending, newest, authors] = await Promise.all([
    getTrendingListings(30).catch(orEmpty),
    getNewestListings(30).catch(orEmpty),
    getPopularAuthorsFromDb(16),
  ]);
  // Samo pravi autori sa Sajma (V, 24. 12. 2026): bodovi u poslednjih 90 dana za aktivan oglas,
  // dodavanje u omiljene i prodaju; prikazuju se samo autori koji sada imaju aktivan oglas.
  return (
    <>
      <Hero />
      <CategoryTiles />
      <ProductCarousel title="Trenutno u trendu" href="/knjige" listings={trending} />
      {authors.length > 0 && <PopularAuthors authors={authors} />}
      <SellSteps />
      <ProductCarousel title="Novo u ponudi" href="/knjige?sort=najnovije" listings={newest} />
      <BlogHomeSection posts={BLOG_POSTS} />
    </>
  );
}
