import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

// Slika koja se prikazuje kad se link ka Sajmu podeli (Facebook, Viber, WhatsApp, X…).
// Isti gradijent kao hero na početnoj.
export const alt = "Sajam: knjige, ploče, igre i stripovi iz ruke u ruku";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GRADIENT =
  "linear-gradient(90deg, rgb(136,166,222) 0%, rgb(144,165,213) 17.5%, rgb(163,180,220) 36%, rgb(164,175,216) 56%, rgb(185,188,226) 75%, rgb(197,192,231) 87.5%, rgb(205,188,236) 100%)";

export default async function OgImage() {
  // Poppins Bold za logo, kao u zaglavlju sajta (OFL licenca, @fontsource/poppins).
  // Ostali tekst je Inter, kao na sajtu.
  const font = (f: string) => readFile(path.join(process.cwd(), "src/app/_og", f));
  const [poppins, inter, interExt] = await Promise.all([
    font("poppins-700.woff"),
    font("inter-400.woff"),
    font("inter-400-ext.woff"),
  ]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 96px",
          backgroundImage: GRADIENT,
          color: "#09090b",
          fontFamily: "Inter",
        }}
      >
        <div style={{ fontFamily: "Poppins", fontSize: 140, fontWeight: 700, letterSpacing: -4 }}>Sajam</div>
        <div style={{ fontSize: 44, marginTop: 12, maxWidth: 900, lineHeight: 1.2 }}>
          Knjige, ploče, igre i stripovi iz ruke u ruku
        </div>
        <div
          style={{
            display: "flex",
            marginTop: 56,
            background: "#09090b",
            color: "#fff",
            fontSize: 26,
            fontFamily: "Poppins",
            fontWeight: 700,
            padding: "18px 34px",
            alignSelf: "flex-start",
            textTransform: "uppercase",
          }}
        >
          sajamonline.com
        </div>
      </div>
    ),
    { ...size, fonts: [
        { name: "Inter", data: inter, weight: 400, style: "normal" },
        { name: "Inter", data: interExt, weight: 400, style: "normal" },
        { name: "Poppins", data: poppins, weight: 700, style: "normal" },
      ] },
  );
}
