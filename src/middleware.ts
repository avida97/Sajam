import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { uskoroHtml } from "@/lib/uskoro";

// Zaključavanje sajta dok nije javan (V, 23. 12. 2026). Radi samo kad u Vercel-u postoji
// promenljiva SAJAM_LOZINKA; na lansiranju se ona obriše i sajt se otvara.
// Od 24. 12. 2026 posetioci vide stranicu „Uskoro“ (src/lib/uskoro.ts). Ulaz u pravi sajt je
// adresa /pristup: pita lozinku (korisničko ime može biti bilo koje) i pamti pristup 30 dana.
const ACCESS_COOKIE = "sajam_pristup";

async function accessToken(password: string) {
  const data = new TextEncoder().encode(`sajam:${password}`);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
}

function basicPasswordOk(request: NextRequest, password: string) {
  const header = request.headers.get("authorization") ?? "";
  if (!header.startsWith("Basic ")) return false;
  try {
    const decoded = atob(header.slice(6));
    return decoded.slice(decoded.indexOf(":") + 1) === password;
  } catch {
    return false;
  }
}

async function locked(request: NextRequest) {
  const password = process.env.SAJAM_LOZINKA;
  if (!password) return null;
  const token = await accessToken(password);
  if (request.cookies.get(ACCESS_COOKIE)?.value === token) return null;

  if (request.nextUrl.pathname === "/pristup") {
    if (!basicPasswordOk(request, password)) {
      return new NextResponse("Pogrešna lozinka.", {
        status: 401,
        headers: { "WWW-Authenticate": 'Basic realm="Sajam", charset="UTF-8"', "X-Robots-Tag": "noindex" },
      });
    }
    const res = NextResponse.redirect(new URL("/", request.url));
    res.cookies.set(ACCESS_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  }
  // Stari način (lozinka u pregledaču) i dalje važi.
  if (basicPasswordOk(request, password)) return null;

  return new NextResponse(uskoroHtml(), {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex", "Cache-Control": "no-store" },
  });
}

// Osvežava Supabase sesiju na svakom zahtevu, da prijava ne istekne usred rada.
export async function middleware(request: NextRequest) {
  const denied = await locked(request);
  if (denied) return denied;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let response = NextResponse.next({ request });
  if (!url || !key) return response;

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(toSet) {
        toSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        toSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  // Slike i statični fajlovi idu bez lozinke (ne otkrivaju sadržaj), sve stranice i API su zaključani.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|images/|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
