import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PhoneCamera } from "@/components/sell/PhoneCamera";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Slikaj proizvod | Sajam", robots: { index: false } };

type Props = { searchParams: Promise<{ k?: string }> };

// Otvara se skeniranjem QR koda iz forme „Postavi oglas“ na računaru.
export default async function PhonePhotosPage({ searchParams }: Props) {
  const { k } = await searchParams;
  const code = k && /^[a-f0-9]{16}$/.test(k) ? k : null;
  if (!code) redirect("/prodaj");
  const me = await getCurrentUser();
  if (!me?.profile) {
    const here = `/prodaj/telefon?k=${code}`;
    redirect(`${here}&nalog=prijava&posle=${encodeURIComponent(here)}`);
  }
  return <PhoneCamera code={code} uid={me.id} />;
}
