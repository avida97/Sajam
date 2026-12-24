"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { phonePhotoPath, toJpeg } from "@/lib/photos";

type Shot = { url: string; state: "saljem" | "poslato" | "greska" };

// Telefon: slika proizvod i šalje fotografije formi na računaru (vidi PhoneUpload).
export function PhoneCamera({ code, uid }: { code: string; uid: string }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  // Redni broj sledeće fotografije pamti se i ako se stranica ponovo učita.
  const key = `sajam-telefon-${code}`;
  const next = useRef(0);
  useEffect(() => {
    next.current = Number(localStorage.getItem(key) ?? 0) || 0;
  }, [key]);

  const send = async (files: FileList | null) => {
    if (!files) return;
    const supabase = createClient();
    for (const f of Array.from(files)) {
      if (!f.type.startsWith("image/") && f.type !== "") continue;
      const preview = URL.createObjectURL(f);
      setShots((s) => [...s, { url: preview, state: "saljem" }]);
      const mark = (state: Shot["state"]) =>
        setShots((s) => s.map((x) => (x.url === preview ? { ...x, state } : x)));
      try {
        const jpeg = await toJpeg(f, { maxSide: 2400 });
        if (!jpeg) throw new Error();
        const n = next.current++;
        localStorage.setItem(key, String(next.current));
        const { error } = await supabase.storage
          .from("listing-images")
          .upload(phonePhotoPath(uid, code, n), jpeg, { contentType: "image/jpeg", upsert: true });
        mark(error ? "greska" : "poslato");
      } catch {
        mark("greska");
      }
    }
  };

  const sent = shots.filter((s) => s.state === "poslato").length;

  return (
    <div className="mx-auto max-w-site px-[16px] pb-[56px] pt-[40px] text-black">
      <h1 className="trim-cap font-serif text-[28px] font-medium italic leading-[0.95]">Slikaj proizvod</h1>
      <p className="mt-[18px] text-[14px] leading-[1.45] text-[#52525b]">
        Fotografije se šalju u formu na računaru. Slikaj prednju i zadnju stranu, hrbat i svako oštećenje, najviše 7.
      </p>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          send(e.target.files);
          e.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="mt-[24px] flex h-[44px] w-full items-center justify-center gap-[8px] bg-ink text-[12px] font-bold uppercase text-white"
      >
        <Image src="/icons/camera.svg" alt="" width={16} height={15} className="invert" />
        {shots.length ? "Slikaj još jednu" : "Slikaj"}
      </button>
      {shots.length > 0 && (
        <>
          <p role="status" className="mt-[20px] text-[13px] font-medium">
            {sent > 0 ? `Poslato na računar: ${sent}` : "Šaljem…"}
          </p>
          <div className="mt-[12px] grid grid-cols-3 gap-[8px]">
            {shots.map((s) => (
              <div key={s.url} className="relative aspect-[3/4] overflow-clip bg-[#f5f6f8]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.url} alt="" className="size-full object-cover" />
                <span className="absolute bottom-[4px] left-[4px] bg-white px-[5px] py-[2px] text-[10px] font-medium">
                  {s.state === "saljem" ? "Šaljem…" : s.state === "poslato" ? "Poslato" : "Nije poslato"}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-[20px] text-[13px] leading-[1.45] text-[#52525b]">
            Kad završiš, nastavi oglas na računaru. Tamo možeš da okreneš ili ukloniš fotografije.
          </p>
        </>
      )}
    </div>
  );
}
