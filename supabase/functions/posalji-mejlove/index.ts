// Edge funkcija „posalji-mejlove“ (Supabase, Deno). Poziva je baza na svakih 5 minuta
// (pg_cron, migracija 20261223000200_imejl_obavestenja.sql) sa ključem iz Vault-a.
// Šalje imejl o nepročitanim porukama i prosleđuje zahteve iz kontakt forme na kontakt@.
// Dok u Supabase > Edge Functions > Secrets nema RESEND_API_KEY, ne šalje ništa.

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
// Do lansiranja linkovi vode na probnu verziju; posle se SITE_URL postavlja na https://sajamonline.com.
const SITE_URL = Deno.env.get("SITE_URL") ?? "https://sajam-git-claude-project-thread-b1nkrc-sajam.vercel.app";
const FROM = "Sajam <no-reply@sajamonline.com>";
const CONTACT_EMAIL = "kontakt@sajamonline.com";

async function rpc<T>(name: string, args: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`${name}: ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

async function send(to: string, subject: string, html: string, replyTo?: string) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  if (!res.ok) throw new Error(`resend: ${res.status} ${await res.text()}`);
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const font = "font-family:Inter,Arial,Helvetica,sans-serif;";

// Isti izgled kao šabloni u supabase/templates.
function layout(preheader: string, heading: string, body: string, button?: { href: string; label: string }, note?: string) {
  return `<!doctype html><html lang="sr-Latn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#f5f6f8;">
<span style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f6f8;"><tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:15px;">
<tr><td style="padding:40px 40px 0 40px;font-family:Poppins,Arial,Helvetica,sans-serif;font-size:26px;font-weight:700;color:#09090b;letter-spacing:-0.5px;">Sajam</td></tr>
<tr><td style="padding:28px 40px 0 40px;${font}font-size:24px;line-height:1.25;font-weight:600;color:#09090b;">${esc(heading)}</td></tr>
<tr><td style="padding:14px 40px 0 40px;${font}font-size:16px;line-height:1.5;color:#3f3f46;">${body}</td></tr>
${button ? `<tr><td style="padding:28px 40px 0 40px;"><a href="${button.href}" style="display:inline-block;background:#09090b;color:#ffffff;${font}font-size:14px;font-weight:700;text-transform:uppercase;text-decoration:none;padding:15px 28px;">${esc(button.label)}</a></td></tr>` : ""}
<tr><td style="padding:28px 40px 40px 40px;${font}font-size:13px;line-height:1.5;color:#71717a;">${note ?? ""}</td></tr>
</table>
<p style="margin:20px 0 0 0;${font}font-size:12px;color:#a1a1aa;">Sajam · knjige, ploče, igre i stripovi iz ruke u ruku</p>
</td></tr></table></body></html>`;
}

const list = (items: string[]) =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} i ${items[items.length - 1]}`;

type Pending = {
  user_id: string;
  email: string;
  display_name: string;
  notification_ids: number[];
  senders: string[];
  titles: string[];
};

type Contact = {
  id: number;
  first_name: string | null;
  last_name: string | null;
  email: string;
  listing_ref: string | null;
  message: string;
  topics: string[] | null;
  created_at: string;
};

async function messageEmails() {
  const rows = await rpc<Pending[]>("pending_message_emails");
  let sent = 0;
  for (const r of rows) {
    const n = r.notification_ids.length;
    const who = esc(list(r.senders));
    const what = esc(list(r.titles.map((t) => `„${t}“`)));
    const subject = n === 1 ? `Nova poruka od: ${list(r.senders)}` : `Nove poruke na Sajmu (${n})`;
    const body =
      n === 1
        ? `Stigla ti je poruka od: ${who}, u vezi sa proizvodom ${what}.`
        : `Stiglo ti je više poruka (${n}) od: ${who}, u vezi sa: ${what}.`;
    const html = layout(
      "Neko čeka tvoj odgovor na Sajmu.",
      n === 1 ? "Imaš novu poruku" : "Imaš nove poruke",
      body,
      { href: `${SITE_URL}/poruke`, label: "Otvori poruke" },
      `Ove imejlove možeš da isključiš u <a href="${SITE_URL}/moj-profil/izmeni" style="color:#71717a;">podešavanjima profila</a>.`,
    );
    try {
      await send(r.email, subject, html);
      await rpc("mark_emailed", { kind: "poruke", ids: r.notification_ids });
      sent++;
    } catch (e) {
      console.error(e);
    }
  }
  return sent;
}

async function contactEmails() {
  const rows = await rpc<Contact[]>("pending_contact_emails");
  let sent = 0;
  for (const c of rows) {
    const name = [c.first_name, c.last_name].filter(Boolean).join(" ") || c.email;
    const lines = [
      `<b>Od:</b> ${esc(name)} (${esc(c.email)})`,
      c.topics?.length ? `<b>Teme:</b> ${esc(c.topics.join(", "))}` : "",
      c.listing_ref ? `<b>Oglas:</b> ${esc(c.listing_ref)}` : "",
      `<br>${esc(c.message).replace(/\n/g, "<br>")}`,
    ].filter(Boolean);
    const html = layout(
      `Nova poruka iz kontakt forme od: ${name}`,
      "Nova poruka iz kontakt forme",
      lines.join("<br>"),
      { href: `${SITE_URL}/admin`, label: "Otvori admin" },
      "Odgovor na ovaj imejl ide direktno pošiljaocu.",
    );
    try {
      await send(CONTACT_EMAIL, `Kontakt forma: ${name}`, html, c.email);
      await rpc("mark_emailed", { kind: "kontakt", ids: [c.id] });
      sent++;
    } catch (e) {
      console.error(e);
    }
  }
  return sent;
}

Deno.serve(async (req) => {
  const token = req.headers.get("x-sajam-token") ?? "";
  const ok = token && (await rpc<boolean>("email_token_ok", { t: token }).catch(() => false));
  if (!ok) return new Response("forbidden", { status: 403 });
  if (!RESEND_API_KEY) return Response.json({ skipped: "RESEND_API_KEY nije podešen" });

  const poruke = await messageEmails().catch((e) => (console.error(e), -1));
  const kontakt = await contactEmails().catch((e) => (console.error(e), -1));
  return Response.json({ poruke, kontakt });
});
