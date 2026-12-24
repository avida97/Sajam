"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/client";
import { SUPABASE_URL } from "@/lib/supabase/env";
import { phonePhotoPath } from "@/lib/photos";

// Na računaru: „Slikaj telefonom“ pokazuje QR kod. Telefon (prijavljen na isti nalog) slika
// i šalje fotografije u privremeni folder, a ova forma ih na svake 2 sekunde preuzima,
// dodaje u oglas i briše iz skladišta (V, 24. 12. 2026).
export function PhoneUpload({
  signedIn,
  slotsLeft,
  onPhoto,
  onNeedLogin,
}: {
  signedIn: boolean;
  slotsLeft: number;
  onPhoto: (file: File) => void;
  onNeedLogin: () => void;
}) {
  const [touch, setTouch] = useState(true);
  const [session, setSession] = useState<{ uid: string; code: string; qr: string } | null>(null);
  const [received, setReceived] = useState(0);
  const next = useRef(0);
  const left = useRef(slotsLeft);
  left.current = slotsLeft;
  const onPhotoRef = useRef(onPhoto);
  onPhotoRef.current = onPhoto;

  useEffect(() => setTouch(window.matchMedia("(pointer: coarse)").matches), []);

  useEffect(() => {
    if (!session) return;
    let stop = false;
    const supabase = createClient();
    const poll = async () => {
      while (!stop && left.current > 0) {
        const path = phonePhotoPath(session.uid, session.code, next.current);
        const r = await fetch(`${SUPABASE_URL}/storage/v1/object/public/listing-images/${path}?t=${Date.now()}`, { cache: "no-store" }).catch(() => null);
        if (stop) return;
        if (!r?.ok) break;
        const blob = await r.blob();
        next.current += 1;
        setReceived((n) => n + 1);
        onPhotoRef.current(new File([blob], `telefon-${next.current}.jpg`, { type: "image/jpeg" }));
        await supabase.storage.from("listing-images").remove([path]);
      }
      if (!stop) timer = setTimeout(poll, 2000);
    };
    let timer = setTimeout(poll, 2000);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [session]);

  if (touch) return null;

  const open = async () => {
    if (session) return setSession(null);
    if (!signedIn) return onNeedLogin();
    const {
      data: { user },
    } = await createClient().auth.getUser();
    if (!user) return onNeedLogin();
    const code = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
    const qr = await QRCode.toDataURL(`${window.location.origin}/prodaj/telefon?k=${code}`, {
      width: 320,
      margin: 1,
      color: { dark: "#09090b", light: "#ffffff" },
    });
    next.current = 0;
    setReceived(0);
    setSession({ uid: user.id, code, qr });
  };

  return (
    <div className="mt-[20px]">
      <button
        type="button"
        onClick={open}
        aria-expanded={!!session}
        className="inline-flex h-[33px] items-center gap-[8px] border border-black bg-white px-[14px] text-[11px] font-bold uppercase text-black"
      >
        <Image src="/icons/camera.svg" alt="" width={14} height={13} />
        {session ? "Zatvori" : "Slikaj telefonom"}
      </button>
      {session && (
        <div className="mt-[14px] flex w-[636px] items-center gap-[24px] border border-[#dfdfdf] bg-white p-[16px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={session.qr} alt="QR kod za slikanje telefonom" width={150} height={150} />
          <div className="text-[13px] leading-[1.45] text-black">
            <p className="text-[14px] font-semibold">Skeniraj QR kod kamerom telefona</p>
            <p className="mt-[6px] text-[#52525b]">
              Na telefonu se prijavi istim nalogom i slikaj proizvod. Fotografije se same pojavljuju ovde, za par
              sekundi. Ovaj prozor drži otvoren dok ne završiš.
            </p>
            <p className="mt-[10px] font-medium">
              {slotsLeft === 0
                ? "Sva mesta za fotografije su popunjena."
                : received > 0
                  ? `Stiglo fotografija: ${received}`
                  : "Čekam fotografije sa telefona…"}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
