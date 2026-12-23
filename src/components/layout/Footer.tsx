import Image from "next/image";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/site";
import { MainButton } from "@/components/ui/MainButton";

// Footer iz Figme (komponenta „Footer“, 725:16773), sa tekstovima na srpskom.
// Kolone su prevedene na srpski (odluka V 11. 11. 2026); umesto linkova koji se u dizajnu
// ponavljaju po kolonama, svaka kolona vodi na postojeće stranice.
const COLUMNS = [
  {
    title: "Sajam",
    links: [
      { name: "O nama", href: "/o-nama" },
      { name: "Kontakt", href: "/kontakt" },
      { name: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Istraži",
    links: [
      { name: "Knjige", href: "/knjige" },
      { name: "Muzika", href: "/muzika" },
      { name: "Igre", href: "/igre" },
      { name: "Mange i stripovi", href: "/mange-i-stripovi" },
      { name: "Oprema", href: "/oprema" },
    ],
  },
  {
    title: "Pomoć i podrška",
    links: [
      { name: "Centar za pomoć", href: "/pomoc" },
      { name: "Bezbednost", href: "/pomoc/nalog/bezbedna-kupovina" },
      { name: "Utisci i predlozi", href: "/kontakt/forma?tema=utisci" },
    ],
  },
  {
    title: "Pravila",
    links: [
      { name: "Uslovi korišćenja", href: "/uslovi-koriscenja" },
      { name: "Politika privatnosti", href: "/privatnost" },
      { name: "Politika kolačića", href: "/kolacici" },
    ],
    width: "w-[114px]",
  },
];

// Adrese naloga su u src/lib/site.ts; Facebook i LinkedIn još ne postoje.
const SOCIALS = [
  { name: "Instagram", icon: "/icons/social-instagram.svg", href: SOCIAL_LINKS.instagram || "#" },
  { name: "Facebook", icon: "/icons/social-facebook.svg", href: SOCIAL_LINKS.facebook || "#" },
  { name: "LinkedIn", icon: "/icons/social-linkedin.svg", href: SOCIAL_LINKS.linkedin || "#" },
];

export function Footer() {
  return (
    <footer className="px-[14px] pb-[14px] max-lg:px-[8px] max-lg:pb-[8px]">
      <div className="mx-auto max-w-[1412px] overflow-hidden rounded-[25px] bg-ink pb-[48px] pt-[70px] text-white max-lg:rounded-[18px] max-lg:pb-[32px] max-lg:pt-[48px]">
        <div className="mx-auto flex w-[317px] max-w-full flex-col items-center text-center">
          <p className="text-[12px] font-medium leading-[0.95] tracking-[-0.48px] text-muted">
            Knjige, ploče, igre i stripovi iz ruke u ruku
          </p>
          <p className="mt-[17px] whitespace-nowrap font-semibold leading-[1.1] tracking-[-2.4px]">
            <span className="text-[48px] max-lg:text-[38px]">Doživi </span>
            <span className="font-serif text-[56px] italic max-lg:text-[44px]">Sajam</span>
            <span className="text-[48px] max-lg:text-[38px]"> online</span>
          </p>
          <MainButton href="/prodaj" variant="light" size="md" className="mt-[10px]">
            Započni prodaju
          </MainButton>
        </div>

        <div className="mt-[78px] flex justify-center gap-[115px] leading-[0.95] max-lg:mt-[48px] max-lg:grid max-lg:grid-cols-2 max-lg:gap-x-[24px] max-lg:gap-y-[36px] max-lg:px-[24px]">
          {COLUMNS.map((col) => (
            <div key={col.title} className={`flex flex-col gap-[17px] max-lg:w-auto ${col.width ?? "w-[131px]"}`}>
              <p className="text-[14px] font-semibold tracking-[-0.14px]">{col.title}</p>
              {col.links.map((l) => (
                <Link
                  key={l.name}
                  href={l.href}
                  className="text-[12px] tracking-[-0.12px] hover:underline"
                >
                  {l.name}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="mx-auto mt-[56px] w-[970px] max-lg:mt-[40px] max-lg:w-auto max-lg:px-[24px]">
          <div className="flex items-center pb-[25px]">
            <p className="mr-[24px] text-[12px] leading-[0.95] tracking-[-0.12px]">Prati nas</p>
            <div className="flex items-center gap-[24px]">
              {SOCIALS.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  aria-label={s.name}
                  {...(s.href !== "#" && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <Image src={s.icon} alt="" width={16} height={16} />
                </a>
              ))}
            </div>
          </div>
          <div className="border-t border-divider-dark pt-[25px] text-center text-[12px] leading-[0.95] tracking-[-0.12px]">
            © 2026 Sajam. Sva prava zadržana.
          </div>
        </div>
      </div>
    </footer>
  );
}
