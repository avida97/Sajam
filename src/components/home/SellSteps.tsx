"use client";

import Image from "next/image";
import { useState } from "react";
import { MainButton } from "@/components/ui/MainButton";

// „Kako se prodaje na Sajmu“ (u Figmi „Napravi mesta za još knjiga“, 412:13259, komponenta 278:652): tri nagnute kartice
// sa koracima i 3D ikonicama. Hover po Figmi: kartica ispod miša se ispravlja i raste, a druge
// dve se okreću u stranu (varijante „Frame 26–28“, smart animate 0,4 s). Položaji su iz
// dizajna (platno 1440 px): središte, veličina i ugao (u Figmi pozitivan ugao je ulevo).
// Tekst je usklađen sa sajtom (odluka V 11. 11. 2026): nema aplikacije ni plaćene oznake za
// slanje, kupac i prodavac se dogovaraju porukama.
type Pose = { cx: number; cy: number; size: number; rot: number };

const STEPS: Array<{
  n: string;
  title: string;
  body: string;
  img: { src: string; w: number; h: number; base: number };
  // Položaj kartice i slike: bez hovera, pa kad je miš na koraku 01, 02 i 03.
  card: Pose[];
  icon: Pose[];
}> = [
  {
    n: "01",
    title: "Napravi profil",
    body: "Registruj se i dodaj ime, grad i fotografiju. Posle toga možeš da postaviš prvi oglas.",
    img: { src: "/images/pocetna/profil.png", w: 186.16, h: 186.16, base: 152 },
    card: [
      { cx: 407.9, cy: 236.1, size: 242, rot: -4.52 },
      { cx: 418.0, cy: 246.5, size: 270, rot: 0 },
      { cx: 411.1, cy: 219.9, size: 230, rot: 15.89 },
      { cx: 410.3, cy: 233.9, size: 230, rot: -4.52 },
    ],
    icon: [
      { cx: 530.7, cy: 254.8, size: 152, rot: -15 },
      { cx: 552.5, cy: 244.5, size: 167, rot: 0 },
      { cx: 517.1, cy: 193.6, size: 131.3, rot: 5.41 },
      { cx: 510.9, cy: 239.3, size: 134.3, rot: -15 },
    ],
  },
  {
    n: "02",
    title: "Postavi oglas",
    body: "Slikaj proizvod, opiši stanje i odredi cenu. Klikni „Objavi oglas“ i oglas je odmah vidljiv.",
    img: { src: "/images/pocetna/oglas.png", w: 208.56, h: 208.56, base: 170.3 },
    card: [
      { cx: 717.5, cy: 277.0, size: 242, rot: 3.97 },
      { cx: 760.5, cy: 286.8, size: 242, rot: 14.18 },
      { cx: 731.5, cy: 277.0, size: 270, rot: 0 },
      { cx: 728.1, cy: 286.2, size: 230, rot: 18.97 },
    ],
    icon: [
      { cx: 831.3, cy: 265.3, size: 170.3, rot: 15 },
      { cx: 870.4, cy: 255.1, size: 158.3, rot: 25.21 },
      { cx: 859.9, cy: 268.9, size: 199.9, rot: 0 },
      { cx: 831.4, cy: 258.6, size: 150.9, rot: 30 },
    ],
  },
  {
    n: "03",
    title: "Prodaj",
    body: "Kupac ti piše porukom. Dogovorite cenu, slanje i plaćanje, pa pošalji paket.",
    img: { src: "/images/pocetna/prodaj.png", w: 227.76, h: 244.96, base: 149.5 },
    card: [
      { cx: 1030.7, cy: 228.0, size: 242, rot: -7.23 },
      { cx: 1076.4, cy: 210.6, size: 230, rot: -12.28 },
      { cx: 1080.0, cy: 284.4, size: 230, rot: -22.23 },
      { cx: 1040.7, cy: 228.0, size: 270, rot: 0 },
    ],
    icon: [
      { cx: 1110.9, cy: 241.5, size: 149.5, rot: -30 },
      { cx: 1155.2, cy: 231.1, size: 138.5, rot: -35.05 },
      { cx: 1161.3, cy: 313.6, size: 128.3, rot: -45 },
      { cx: 1145.4, cy: 224.1, size: 159.8, rot: -15 },
    ],
  },
];

const CARD_W = 242;
const CARD_H = 312;
const EASE = "transform 400ms cubic-bezier(0.42, 0, 0.58, 1)";

export function SellSteps() {
  // 0 = bez hovera, 1–3 = miš je na koraku 01–03.
  const [active, setActive] = useState(0);

  return (
    <section className="mx-auto h-[792px] max-w-site pt-[50px] max-lg:h-auto max-lg:pb-[24px] max-lg:pt-[48px]">
      <div className="mx-auto flex w-[416px] max-w-full flex-col items-center px-[16px] text-center">
        <h2 className="trim-cap text-[48px] font-semibold leading-[1.1] tracking-[-2.4px] text-black max-lg:text-[34px] max-lg:tracking-[-1.5px]">
          Kako se <span className="font-serif text-[56px] font-semibold italic tracking-[-2.24px] max-lg:text-[40px] max-lg:tracking-[-1.5px]">prodaje</span> na
          Sajmu
        </h2>
        <p className="trim-cap mt-[42px] text-[16px] max-lg:mt-[24px] font-medium leading-[0.95] tracking-[-0.64px] text-[#7c7c7c]">
          Tri koraka do prve prodaje.
        </p>
        <MainButton href="/prodaj" size="md" className="mt-[32px]">
          Započni prodaju
        </MainButton>
      </div>

      {/* Telefon: koraci jedan ispod drugog, iste kartice i slike, bez pomeranja. */}
      <ol className="mt-[32px] flex flex-col gap-[12px] px-[16px] lg:hidden">
        {STEPS.map((s) => (
          <li key={s.n} className="relative overflow-hidden rounded-[15px] bg-[#f5f6f8] py-[22px] pl-[22px] pr-[120px] text-black">
            <p className="text-[11px] leading-[1.4]">{s.n}</p>
            <h3 className="mt-[6px] font-serif text-[17px] font-bold italic leading-[1.4]">{s.title}</h3>
            <p className="mt-[6px] text-[15px] leading-[1.4]">{s.body}</p>
            <Image
              src={s.img.src}
              alt=""
              width={Math.round(s.img.w)}
              height={Math.round(s.img.h)}
              className="pointer-events-none absolute right-[-18px] top-1/2 h-auto w-[130px] -translate-y-1/2"
            />
          </li>
        ))}
      </ol>
      <div className="relative mt-[32px] h-[496px] w-[1440px] max-lg:hidden" onMouseLeave={() => setActive(0)}>
        {STEPS.map((s, i) => {
          const c0 = s.card[0];
          const c = s.card[active];
          const p0 = s.icon[0];
          const p = s.icon[active];
          const enter = () => setActive(i + 1);
          return (
            <div key={s.n} className="contents">
              <div
                onMouseEnter={enter}
                className="absolute h-[312px] w-[242px] overflow-hidden rounded-[15px] bg-[#f5f6f8] px-[25px] pt-[26px] text-black"
                style={{
                  left: c0.cx - CARD_W / 2,
                  top: c0.cy - CARD_H / 2,
                  transform: `translate(${c.cx - c0.cx}px, ${c.cy - c0.cy}px) rotate(${-c.rot}deg) scale(${c.size / CARD_W})`,
                  transition: EASE,
                  zIndex: active === i + 1 ? 2 : 1,
                }}
              >
                <p className="text-[11px] leading-[1.4]">{s.n}</p>
                <h3 className="mt-[9px] font-serif text-[15px] font-bold italic leading-[1.4]">{s.title}</h3>
                <p className="mt-[7px] h-[141px] text-[15px] leading-[1.4]">{s.body}</p>
              </div>
              {/* Slika je izvezena već nagnuta (ugao iz stanja bez hovera), pa se okreće za razliku. */}
              <Image
                src={s.img.src}
                alt=""
                width={Math.round(s.img.w)}
                height={Math.round(s.img.h)}
                className="pointer-events-none absolute"
                style={{
                  left: p0.cx - s.img.w / 2,
                  top: p0.cy - s.img.h / 2,
                  width: s.img.w,
                  height: s.img.h,
                  maxWidth: "none",
                  transform: `translate(${p.cx - p0.cx}px, ${p.cy - p0.cy}px) rotate(${-(p.rot - p0.rot)}deg) scale(${p.size / s.img.base})`,
                  transition: EASE,
                  zIndex: 3,
                }}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
