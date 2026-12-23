"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MainButton } from "@/components/ui/MainButton";

const GRADIENT =
  "linear-gradient(90deg, rgb(136,166,222) 0%, rgb(144,165,213) 17.5%, rgb(163,180,220) 36%, rgb(164,175,216) 56%, rgb(185,188,226) 75%, rgb(197,192,231) 87.5%, rgb(205,188,236) 100%)";

const STEPS = [
  { title: "Objavi ili pronađi", body: "Prodavac objavi oglas za par minuta: skenira ISBN, a Sajam sam popuni podatke. Kupac ga nađe pretragom ili kroz kategorije.", href: "/pomoc/prodaja/kako-da-objavim-oglas", link: "Kako da objavim oglas", icon: "/images/pocetna/oglas.png" },
  { title: "Dogovorite se porukama", body: "Kupac piše prodavcu, pa se zajedno dogovore o stanju, ceni, slanju i plaćanju.", href: "/pomoc/kupovina/pisanje-prodavcu", link: "Kako da pišem prodavcu", icon: "/images/pocetna/profil.png" },
  { title: "Preuzmi i oceni", body: "Kad proizvod stigne, kupac oceni prodavca, da i drugi znaju kako je prošlo.", href: "/pomoc/nalog/kako-rade-ocene", link: "Kako rade ocene", icon: "/images/pocetna/prodaj.png" },
];

const FAQ = [
  { q: "Šta mogu da prodam na Sajmu?", a: "Knjige, muziku, igre, mange, stripove i opremu za te hobije. Oglas mora da opisuje stvaran proizvod koji imaš.", href: "/pomoc/prodaja/kako-da-objavim-oglas" },
  { q: "Kako se plaća?", a: "Način plaćanja dogovaraš sa prodavcem: pouzećem, uplatom na račun ili gotovinom pri preuzimanju.", href: "/pomoc/kupovina/kako-se-placa" },
  { q: "Kako stiže proizvod?", a: "Prodavac šalje poštom ili kurirskom službom, ili se dogovorite za lično preuzimanje.", href: "/pomoc/kupovina/nacini-slanja" },
  { q: "Šta ako proizvod nije kao u opisu?", a: "Prvo piši prodavcu. Ostavi iskrenu ocenu, a ozbiljan problem prijavi timu Sajma.", href: "/pomoc/kupovina/artikal-nije-kao-u-opisu" },
];

function Title({ parts, size = 56, className = "", as: Tag = "h2" }: { parts: Array<string | { s: string } | { br: true }>; size?: number; className?: string; as?: "h1" | "h2" }) {
  return (
    <Tag className={`font-semibold leading-[1.05] ${className}`} style={{ fontSize: `clamp(${Math.round(size * 0.55)}px, ${(size / 14.4).toFixed(2)}vw, ${size}px)`, letterSpacing: "-0.05em" }}>
      {parts.map((p, i) =>
        typeof p === "string" ? (
          <span key={i}>{p}</span>
        ) : "br" in p ? (
          <br key={i} />
        ) : (
          <span key={i} className="font-serif italic" style={{ fontSize: "1.15em", letterSpacing: "-0.035em" }}>
            {p.s}
          </span>
        ),
      )}
    </Tag>
  );
}

function Reveal({ children, delay = 0, className = "" }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.15 });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: on ? 1 : 0,
        transform: on ? "none" : "translateY(28px)",
        filter: on ? "none" : "blur(6px)",
        transition: `opacity 700ms ${delay}ms, transform 700ms ${delay}ms cubic-bezier(.2,.7,.2,1), filter 700ms ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

function GradientBox({ children, className = "", inner = "" }: { children: React.ReactNode; className?: string; inner?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-[15px] ${className}`} style={{ backgroundImage: GRADIENT }}>
      <div className="ab-blob absolute left-[8%] top-[5%] size-[360px] rounded-full bg-white/40 blur-[60px]" />
      <div className="ab-blob absolute bottom-[-15%] right-[10%] size-[400px] rounded-full bg-[#e9d7ff]/60 blur-[70px]" style={{ animationDelay: "-9s" }} />
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full opacity-[0.15] mix-blend-multiply">
        <filter id="ab-sum">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ab-sum)" />
      </svg>
      <div className={`relative ${inner}`}>{children}</div>
    </div>
  );
}

function Opener({ eyebrow = "O nama" }: { eyebrow?: string }) {
  return (
    <section className="mx-auto max-w-[980px] px-[24px] pt-[90px] text-center max-lg:px-[16px] max-lg:pt-[48px]">
      <Reveal>
        <p className="text-[13px] font-semibold uppercase tracking-[2px] text-[#7c7c7c]">{eyebrow}</p>
        <Title as="h1" className="mt-[22px]" size={64} parts={["Stvari koje ", { s: "volimo" }, " zaslužuju", { br: true }, "drugi ", { s: "život" }]} />
      </Reveal>
    </section>
  );
}

function WhyText() {
  return (
    <>
      <h3 className="font-serif text-[30px] italic">Zašto Sajam?</h3>
      <p className="mt-[20px] text-[16px] leading-[1.7] text-[#444]">
        Svako ima policu punu knjiga koje je već pročitao, kutiju ploča koje više ne sluša ili igru koja skuplja prašinu. A negde je
        neko ko baš to traži.
      </p>
      <p className="mt-[16px] text-[16px] leading-[1.7] text-[#444]">
        Sajam spaja te ljude. To je mesto gde se knjige (i još ponešto) prodaju jednostavno i bez posrednika.
      </p>
    </>
  );
}

function Why() {
  return (
    <section className="mx-auto mt-[120px] grid max-w-site grid-cols-[1fr_520px] items-center gap-[80px] px-[182px] max-lg:mt-[64px] max-lg:grid-cols-1 max-lg:gap-[32px] max-lg:px-[16px]">
      <Reveal>
        <WhyText />
      </Reveal>
      <Reveal delay={150}>
        <div className="relative h-[420px] overflow-hidden rounded-[20px] max-lg:h-[260px]">
          <Image src="/images/blog/vinil-boja.png" alt="Police sa pločama" fill sizes="(max-width: 1023px) 100vw, 520px" className="object-cover" />
        </div>
      </Reveal>
    </section>
  );
}

function Faq({ className = "" }: { className?: string }) {
  const [open, setOpen] = useState(0);
  return (
    <section className={`mx-auto grid max-w-site grid-cols-[360px_1fr] gap-[80px] px-[182px] max-lg:grid-cols-1 max-lg:gap-[32px] max-lg:px-[16px] ${className}`}>
      <Reveal>
        <Title parts={["Česta ", { s: "pitanja" }]} size={44} />
        <p className="mt-[16px] text-[15px] leading-[1.6] text-[#666]">Sve ostalo je u Centru za pomoć.</p>
        <MainButton href="/pomoc" size="md" variant="light" className="mt-[24px] border-[#e1e1e1]">
          Centar za pomoć
        </MainButton>
      </Reveal>
      <div className="border-t border-[#e1e1e1]">
        {FAQ.map((f, i) => (
          <div key={f.q} className="border-b border-[#e1e1e1]">
            <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between py-[22px] text-left text-[17px] font-semibold">
              {f.q}
              <span className="text-[22px] font-light transition-transform duration-300" style={{ transform: open === i ? "rotate(45deg)" : "none" }}>
                +
              </span>
            </button>
            <div className="grid transition-[grid-template-rows] duration-300" style={{ gridTemplateRows: open === i ? "1fr" : "0fr" }}>
              <div className="overflow-hidden">
                <p className="pb-[22px] text-[15px] leading-[1.6] text-[#555]">
                  {f.a}{" "}
                  <Link href={f.href} className="font-semibold text-black underline-offset-4 hover:underline">
                    Više →
                  </Link>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}


// „Šta nam je važno“ (V 13. 11. 2026, predlog 2): misija kao veliki citat na gradijentu.
function Important() {
  return (
    <section className="mx-auto mt-[120px] max-w-site px-[72px] max-lg:mt-[64px] max-lg:px-[12px]">
      <Reveal>
        <GradientBox className="px-[100px] py-[100px] text-center max-lg:px-[20px] max-lg:py-[56px]" inner="flex flex-col items-center">
          <p className="text-[13px] font-semibold uppercase tracking-[2px] text-black/60">Šta nam je važno</p>
          <p className="mt-[28px] max-w-[900px] text-[44px] font-semibold leading-[1.15] tracking-[-2px] max-lg:text-[28px] max-lg:tracking-[-1px]">
            Da <span className="font-serif text-[50px] italic max-lg:text-[32px]">knjigoljupci</span> i{" "}
            <span className="font-serif text-[50px] italic max-lg:text-[32px]">knjigofili</span> imaju svoje mesto na internetu.
          </p>
          <p className="mt-[28px] max-w-[620px] text-[16px] leading-[1.7] text-black/70">
            Ovde knjige, ploče, igre i stripovi prelaze iz ruke u ruku.
          </p>
        </GradientBox>
      </Reveal>
    </section>
  );
}

// Stranica „O nama“ (V 13. 11. 2026): elementi koje je V izabrala iz varijacija „Priče“, ovim redom:
// naslov → zašto Sajam → šta nam je važno → kako funkcioniše → česta pitanja → Sajam pravimo zajedno.
// Blog i poziv „Imaš nešto što ti više ne treba?“ sklonjeni (V: idu na drugu stranicu). Bez osnivača kao osoba i bez naglaska da je Sajam besplatan.
// Ikonice u karticama „Kako funkcioniše“ lebde i beže od miša (kao u heru početne).
function dodge(e: React.MouseEvent<HTMLDivElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget.querySelector<HTMLElement>("[data-dodge]");
  if (!el) return;
  const box = e.currentTarget.getBoundingClientRect();
  const dx = el.offsetLeft + el.offsetWidth / 2 - (e.clientX - box.left);
  const dy = el.offsetTop + el.offsetHeight / 2 - (e.clientY - box.top);
  const d = Math.hypot(dx, dy) || 1;
  const R = 220;
  const push = d > R ? 0 : ((R - d) / R) * 110;
  el.style.transform = push ? `translate(${(dx / d) * push}px, ${(dy / d) * push}px) rotate(${(dx / d) * push * 0.15}deg)` : "";
}
function undodge(e: React.MouseEvent<HTMLDivElement>) {
  const el = e.currentTarget.querySelector<HTMLElement>("[data-dodge]");
  if (el) el.style.transform = "";
}

export function AboutPage() {
  return (
    <div className="pb-[110px] text-black">
      <style>{CSS}</style>
      <Opener />
      <Why />
      <Important />

      {/* Kako radi */}
      <section className="mx-auto mt-[120px] max-w-site px-[72px] max-lg:mt-[64px] max-lg:px-[16px]">
        <Title parts={["Kako ", { s: "funkcioniše" }]} size={44} className="text-center" />
        <div className="mt-[50px] grid grid-cols-3 gap-[20px] max-lg:mt-[28px] max-lg:grid-cols-1 max-lg:gap-[12px]">
          {STEPS.map((s, i) => (
            <Reveal key={s.title} delay={i * 120}>
              <div onMouseMove={dodge} onMouseLeave={undodge} className="group relative h-[320px] overflow-hidden rounded-[20px] bg-[#f5f6f8] p-[34px] max-lg:h-[240px] max-lg:p-[24px]">
                <h3 className="text-[24px] font-semibold tracking-[-0.5px]">{s.title}</h3>
                <p className="mt-[12px] w-[250px] max-w-[60%] text-[14px] leading-[1.6] text-[#555]">{s.body}</p>
                <Link href={s.href} className="relative z-10 mt-[16px] inline-block text-[12px] font-semibold underline-offset-4 hover:underline">
                  {s.link} →
                </Link>
                <div data-dodge className="pointer-events-none absolute bottom-[10px] right-[10px] transition-transform duration-500 ease-out">
                  <Image
                    src={s.icon}
                    alt=""
                    width={209}
                    height={209}
                    className="ab-bob"
                    style={{ width: 140, height: "auto", animationDelay: `${-i * 1.6}s` }}
                  />
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Faq className="mt-[120px] max-lg:mt-[64px]" />

      <section className="mx-auto mt-[120px] max-w-site px-[182px] max-lg:mt-[64px] max-lg:px-[16px]">
        <Reveal>
          <div className="flex items-center justify-between gap-[60px] rounded-[20px] bg-[#f5f6f8] px-[56px] py-[50px] max-lg:flex-col max-lg:items-start max-lg:gap-[24px] max-lg:px-[24px] max-lg:py-[32px]">
            <div>
              <Title parts={["Sajam pravimo ", { s: "zajedno" }]} size={36} />
              <p className="mt-[14px] max-w-[560px] text-[15px] leading-[1.6] text-[#555]">
                Fali ti kategorija, nešto ne radi kako treba ili imaš ideju? Čitamo svaku poruku.
              </p>
            </div>
            <MainButton href="/kontakt/forma?tema=utisci" size="md">
              Pošalji utisak
            </MainButton>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

const CSS = `
@keyframes ab-blob { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(60px,-30px) scale(1.1) } }
.ab-blob { animation: ab-blob 18s ease-in-out infinite; }
@keyframes ab-bob { 0%,100% { translate: 0 0; rotate: 0deg } 50% { translate: 0 -12px; rotate: -4deg } }
.ab-bob { animation: ab-bob 5s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .ab-blob, .ab-bob { animation: none !important } }
`;
