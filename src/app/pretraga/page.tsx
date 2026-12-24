import Image from "next/image";
import type { Metadata } from "next";
import { SaveSearchButton } from "@/components/catalog/SaveSearchButton";
import { saveSearchProps } from "@/lib/saved-searches-server";
import { CategoryHero } from "@/components/catalog/CategoryHero";
import { FilterSidebar, type FilterGroup } from "@/components/catalog/FilterSidebar";
import { Pagination } from "@/components/catalog/Pagination";
import { ProductCard } from "@/components/catalog/ProductCard";
import { SortPill } from "@/components/catalog/SortPill";
import { SubcategoryTabs } from "@/components/catalog/SubcategoryTabs";
import { CATEGORIES } from "@/lib/categories";
import { CONDITIONS } from "@/lib/conditions";
import { LANGUAGES } from "@/lib/genres";
import { parseFilters, type SearchParams } from "@/lib/listings/params";
import { getFacets, getListings } from "@/lib/listings/query";

type Props = { searchParams: Promise<SearchParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = (await searchParams).q;
  return { title: typeof q === "string" && q.trim() ? `Pretraga: ${q.trim()}` : "Pretraga" };
}

// Rezultati pretrage iz nav bara. Posebnog ekrana nema u Figmi, pa je stranica
// sklopljena od stranice kategorije („Products Knjige“ 500:7184): isti hero sa pretragom,
// kapsula sa kategorijama umesto potkategorija, filteri, sortiranje i kartice.
export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const cat = typeof sp.kategorija === "string" ? CATEGORIES.find((c) => c.slug === sp.kategorija) : undefined;
  const filters = { ...parseFilters(sp), category: cat?.slug };
  const [{ items, total, page, pageCount }, facets, saveProps] = await Promise.all([
    getListings(filters),
    getFacets(filters),
    saveSearchProps(filters),
  ]);

  const link = (changes: Record<string, string | null>) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "strana") qs.set(k, v);
    for (const [k, v] of Object.entries(changes)) {
      if (v) qs.set(k, v);
      else qs.delete(k);
    }
    const s = qs.toString();
    return s ? `/pretraga?${s}` : "/pretraga";
  };

  const filtered = Object.entries(sp).some(([k, v]) => !!v && !["strana", "sort", "kategorija"].includes(k));

  const groups: FilterGroup[] = [
    {
      kind: "check",
      param: "stanje",
      title: "Stanje",
      options: CONDITIONS.map((c) => ({ value: c.value, label: c.label, count: facets.condition(c.value) })),
    },
    {
      kind: "check",
      param: "jezik",
      title: "Jezik",
      options: LANGUAGES.map((l) => ({ value: l, label: l, count: facets.language(l) })),
    },
    {
      kind: "select",
      param: "grad",
      title: "Lokacija",
      placeholder: "Izaberi grad",
      options: facets.cities.map((c) => ({ value: c, label: c })),
    },
  ];

  return (
    <>
      <CategoryHero action="/pretraga" query={filters.q} placeholder="Pretraži knjigu, autora, izdavača…" />

      <section className="mx-auto max-w-site pb-[80px] pt-[50px] max-lg:pb-[48px] max-lg:pt-[24px]">
        <div className="pl-[292px] max-lg:overflow-x-auto max-lg:px-[16px] max-lg:[scrollbar-width:none]">
          <SubcategoryTabs
            className="w-[856px] max-lg:w-max max-lg:gap-[4px]"
            items={[
              { href: link({ kategorija: null }), name: "Sve kategorije", active: !cat },
              ...CATEGORIES.map((c) => ({ href: link({ kategorija: c.slug }), name: c.name, active: c.slug === cat?.slug })),
            ]}
          />
        </div>

        <div className="mt-[50px] flex h-[41px] items-center justify-between pl-[291px] pr-[72px] max-lg:mt-[20px] max-lg:h-auto max-lg:flex-wrap max-lg:gap-[12px] max-lg:px-[16px]">
          <div className="flex items-center gap-[28px] max-lg:flex-wrap max-lg:gap-[12px]">
            <p className="text-[13px] font-medium leading-[1.5] text-black">
              {filters.q ? (
                <>
                  Rezultati za „{filters.q}“: {total}
                </>
              ) : (
                <>Proizvodi: {total}</>
              )}
            </p>
            <SaveSearchButton {...saveProps} />
          </div>
          <SortPill current={filters.sort ?? "najnovije"} />
        </div>

        <div className="flex gap-[24px] pl-[72px] pr-[72px] max-lg:flex-col max-lg:gap-0 max-lg:px-[16px]">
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
              <p className="pt-[40px] text-[14px] leading-[1.5] text-black">
                {filtered
                  ? `${filters.q ? `Nema proizvoda za „${filters.q}“.` : "Nema proizvoda za izabrane filtere."} Probaj sa manje reči ili bez filtera.`
                  : "Ovde još nema proizvoda."}
              </p>
            )}
            <div className="mt-[80px] flex justify-center max-lg:mt-[48px]">
              <Pagination page={page} pageCount={pageCount} href={(p) => link({ strana: p > 1 ? String(p) : null })} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
