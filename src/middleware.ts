import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Zaključavanje sajta lozinkom dok nije javan (V, 23. 12. 2026). Radi samo kad u Vercel-u postoji
// promenljiva SAJAM_LOZINKA; na lansiranju se ona obriše i sajt se otvara. Korisničko ime može biti bilo koje.
function locked(request: NextRequest) {
  const password = process.env.SAJAM_LOZINKA;
  if (!password) return null;
  const header = request.headers.get("authorization") ?? "";
  if (header.startsWith("Basic ")) {
    try {
      const decoded = atob(header.slice(6));
      if (decoded.slice(decoded.indexOf(":") + 1) === password) return null;
    } catch {
      // Neispravno zaglavlje: tretira se kao pogrešna lozinka.
    }
  }
  return new NextResponse("Sajam još nije otvoren.", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Sajam", charset="UTF-8"', "X-Robots-Tag": "noindex" },
  });
}

// Osvežava Supabase sesiju na svakom zahtevu, da prijava ne istekne usred rada.
export async function middleware(request: NextRequest) {
  const denied = locked(request);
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
  // Slike i statični fajlovi idu bez lozinke (ne otkrivaju sadržaj), sve stranice i API traže lozinku.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icons/|images/|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)"],
};
