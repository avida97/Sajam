import { CategoryBlog, SellCta } from "@/components/catalog/CategoryExtras";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryHero } from "@/components/catalog/CategoryHero";
import { FilterSidebar, type FilterGroup } from "@/components/catalog/FilterSidebar";
import { Pagination } from "@/components/catalog/Pagination";
import { ProductCard } from "@/components/catalog/ProductCard";
import { ProductCarousel } from "@/components/catalog/ProductCarousel";
import { SaveSearchButton } from "@/components/catalog/SaveSearchButton";
import { SortPill } from "@/components/catalog/SortPill";
import { SubcategoryTabs } from "@/components/catalog/SubcategoryTabs";
import { CATEGORIES, HIDDEN_FIELDS } from "@/lib/categories";
import { CONDITIONS } from "@/lib/conditions";
import { BUNDLE_RANGES, GENRES, LANGUAGES } from "@/lib/genres";
import { parseFilters, type SearchParams } from "@/lib/listings/params";
import { getFacets, getListings, getTrendingListings } from "@/lib/listings/query";
import { saveSearchProps } from "@/lib/saved-searches-server";

// „Sve knjige“ u traci potkategorija, prilagođeno rodu za ostale kategorije.
const ALL_LABEL: Record<string, string> = {
  knjige: "Sve knjige",
  muzika: "Sva muzika",
  igre: "Sve igre",
  "mange-i-stripovi": "Sve mange i stripovi",
  oprema: "Sva oprema",
};

// Lista proizvoda jedne kategorije po Figmi („Products Knjige“ 500:7184).
export async function CategoryPage({
  categorySlug,
  subcategorySlug,
  searchParams,
}: {
  categorySlug: string;
  subcategorySlug?: string;
  searchParams: SearchParams;
}) {
  const category = CATEGORIES.find((c) => c.slug === categorySlug);
  if (!category) notFound();
  const sub = subcategorySlug ? category.subcategories.find((s) => s.slug === subcategorySlug) : undefined;
  if (subcategorySlug && !sub) notFound();

  const base = sub ? `/${category.slug}/${sub.slug}` : `/${category.slug}`;
  const filters = { ...parseFilters(searchParams), category: category.slug, subcategory: sub?.slug };
  const [{ items, page, pageCount }, facets, trending, saveProps] = await Promise.all([
    getListings(filters),
    getFacets(filters),
    getTrendingListings(30, category.slug),
    saveSearchProps(filters),
  ]);

  const isBookLike = category.itemType === "knjiga" || category.itemType === "manga_strip";
  const hidden = HIDDEN_FIELDS[category.itemType];
  const groups: FilterGroup[] = [];
  if (GENRES[category.itemType].length)
    groups.push({
      kind: "select",
      param: "zanr",
      title: "Žanrovi",
      placeholder: "Izaberi žanr",
      options: GENRES[category.itemType].map((g) => ({ value: g.slug, label: g.name })),
    });
  groups.push({
    kind: "check",
    param: "stanje",
    title: category.itemType === "knjiga" ? "Stanje knjige" : "Stanje",
    options: CONDITIONS.map((c) => ({ value: c.value, label: c.label, count: facets.condition(c.value) })),
  });
  if (isBookLike)
    groups.push({
      kind: "check",
      param: "broj",
      title: "Broj knjiga u paketu",
      options: BUNDLE_RANGES.map((r) => ({ value: r.value, label: r.label, count: facets.bundle(r.value) })),
    });
  if (!hidden.includes("author"))
    groups.push({
      kind: "select",
      param: "autor",
      title: "Autori",
      placeholder: "Izaberi autora",
      // Izabrani autor (npr. sa početne) ostaje vidljiv u polju i kad nema njegovih oglasa.
      options: withSelected(facets.authors, filters.author).map((a) => ({ value: a, label: a })),
    });
  if (isBookLike)
    groups.push({
      kind: "check",
      param: "jezik",
      title: "Jezik",
      options: LANGUAGES.map((l) => ({ value: l, label: l, count: facets.language(l) })),
    });
  groups.push({
    kind: "select",
    param: "grad",
    title: "Lokacija",
    placeholder: "Izaberi grad",
    options: withSelected(facets.cities, filters.city).map((c) => ({ value: c, label: c })),
  });

  // Prazna kategorija bez ijednog filtera nije isto što i filteri bez rezultata.
  const filtered = Object.entries(searchParams).some(([k, v]) => !!v && !["strana", "sort"].includes(k));

  const pageHref = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (typeof v === "string" && k !== "strana") qs.set(k, v);
    if (p > 1) qs.set("strana", String(p));
    const s = qs.toString();
    return s ? `${base}?${s}` : base;
  };

  return (
    <>
      <CategoryHero
        category={category.slug}
        action={base}
        query={filters.q}
        placeholder={isBookLike ? "Pretraži knjigu, autora…" : "Pretraži proizvod…"}
      />

      <section className="mx-auto max-w-site pb-[80px] pt-[50px] max-lg:pb-[48px] max-lg:pt-[24px]">
        <div className="pl-[292px] max-lg:overflow-x-auto max-lg:px-[16px] max-lg:[scrollbar-width:none]">
          <SubcategoryTabs
            className="w-[856px] max-lg:w-max max-lg:gap-[4px]"
            items={[
              { href: `/${category.slug}`, name: ALL_LABEL[category.slug] ?? "Sve", active: !sub },
              ...category.subcategories.map((s) => ({
                href: `/${category.slug}/${s.slug}`,
                name: s.name,
                active: s.slug === sub?.slug,
              })),
            ]}
          />
        </div>

        <div className="mt-[50px] flex h-[41px] items-center justify-between pl-[291px] pr-[72px] max-lg:mt-[20px] max-lg:h-auto max-lg:flex-wrap max-lg:gap-[12px] max-lg:px-[16px]">
          <SaveSearchButton {...saveProps} />
          <SortPill current={filters.sort ?? "najnovije"} />
        </div>

        <div className="flex gap-[24px] pl-[72px] pr-[72px] max-lg:flex-col max-lg:gap-0 max-lg:px-[16px]">
          {/* Telefon: filteri su sklopljeni iza dugmeta „Filteri“. */}
          <details className="group mt-[16px] border-y-[0.7px] border-line lg:hidden">
            <summary className="flex h-[48px] cursor-pointer list-none items-center justify-between text-[14px] font-semibold [&::-webkit-details-marker]:hidden">
              Filteri
              <Image src="/icons/chevron-down.svg" alt="" width={11} height={6} className="group-open:rotate-180" />
            </summary>
            <div className="pb-[24px] pt-[8px]">
              <FilterSidebar groups={groups} />
            </div>
          </details>
          <aside className="-mt-[24px] w-[196px] shrink-0 max-lg:hidden">
            <FilterSidebar groups={groups} />
          </aside>
          <div className="mt-[16px] min-w-0 flex-1 max-lg:mt-[24px]">
            {items.length ? (
              <div className="grid grid-cols-[repeat(5,196px)] gap-x-[24px] gap-y-[50px] max-lg:grid-cols-2 max-lg:gap-x-[12px] max-lg:gap-y-[32px]">
                {items.map((l) => (
                  <ProductCard key={l.id} listing={l} />
                ))}
              </div>
            ) : (
              <div className="pt-[40px] text-[14px] text-black">
                <p>
                  {filters.author
                    ? `Trenutno nema oglasa za autora ${filters.author}${Object.keys(searchParams).some((k) => !["autor", "strana", "sort"].includes(k)) ? " uz izabrane filtere" : ""}.`
                    : filtered
                      ? "Nema proizvoda za izabrane filtere."
                      : "Ovde još nema proizvoda."}
                </p>
                <Link href={filtered ? base : "/prodaj"} className="mt-[12px] inline-block text-[13px] font-medium underline">
                  {filtered ? "Obriši filtere" : "Postavi oglas"}
                </Link>
              </div>
            )}
            <div className="mt-[80px] flex justify-center max-lg:mt-[48px]">
              <Pagination page={page} pageCount={pageCount} href={pageHref} />
            </div>
          </div>
        </div>
      </section>

      <ProductCarousel title="Trenutno u trendu" href={`/${category.slug}`} listings={trending} />
      <CategoryBlog categorySlug={category.slug} />
      <SellCta />
    </>
  );
}

function withSelected(list: string[], selected?: string) {
  return selected && !list.includes(selected) ? [selected, ...list] : list;
}
