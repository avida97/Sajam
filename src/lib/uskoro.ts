import { SOCIAL_LINKS } from "@/lib/site";

// Stranica „Uskoro“ dok sajt nije javan (V, 24. 12. 2026): posetioci sa mreža umesto prozora
// za lozinku vide ovo. Samostalan HTML (bez menija i podnožja sajta), vraća ga middleware.
export function uskoroHtml() {
  return `<!DOCTYPE html>
<html lang="sr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sajam · Uskoro</title>
<meta name="description" content="Online sajam knjiga, muzike, igara, mangi, stripova i opreme. Otvaramo uskoro.">
<meta property="og:title" content="Sajam · Uskoro">
<meta property="og:description" content="Online sajam knjiga, muzike, igara, mangi, stripova i opreme. Otvaramo uskoro.">
<link rel="icon" href="/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Poppins:wght@700&family=Source+Serif+4:ital,wght@1,500&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  html,body{height:100%}
  body{font-family:Inter,system-ui,sans-serif;color:#09090b;background:#fff;display:flex;flex-direction:column;min-height:100%}
  header{height:72px;display:flex;align-items:center;justify-content:center;border-bottom:1px solid #eee}
  .logo{font-family:Poppins,sans-serif;font-weight:700;font-size:24px;letter-spacing:.5px}
  main{flex:1;padding:20px 72px}
  .hero{position:relative;overflow:hidden;border-radius:15px;min-height:calc(100vh - 72px - 40px - 64px);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:56px 24px;
    background:linear-gradient(90deg,#88a6de 0%,#90a5d5 17.5%,#a3b4dc 36%,#a4afd8 56%,#b9bce2 75%,#c5c0e7 87.5%,#cdbcec 100%)}
  .blob{position:absolute;border-radius:50%;filter:blur(60px);animation:float 18s ease-in-out infinite}
  .b1{left:8%;top:10%;width:380px;height:380px;background:rgba(255,255,255,.4)}
  .b2{right:10%;top:30%;width:300px;height:300px;background:rgba(136,166,222,.7);animation-delay:-6s}
  .b3{bottom:-10%;left:40%;width:420px;height:420px;background:rgba(233,215,255,.6);animation-delay:-12s}
  @keyframes float{0%,100%{transform:translate(0,0)}33%{transform:translate(40px,-30px)}66%{transform:translate(-30px,25px)}}
  @media (prefers-reduced-motion:reduce){.blob{animation:none}}
  .in{position:relative;max-width:640px}
  h1{font-family:"Source Serif 4",serif;font-style:italic;font-weight:500;font-size:64px;line-height:1;letter-spacing:-.6px}
  .count{margin-top:32px;display:flex;gap:12px;justify-content:center}
  .count div{min-width:96px;padding:16px 8px;background:rgba(255,255,255,.55);border-radius:12px;display:flex;flex-direction:column;align-items:center}
  .count b{font-size:44px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
  .count span{margin-top:8px;font-size:12px;font-weight:500;text-transform:uppercase;letter-spacing:.4px}
  p.date{margin-top:16px;font-size:14px;font-weight:500}
  p.lead{margin-top:24px;font-size:18px;line-height:1.5}
  .links{margin-top:36px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
  .links a{display:inline-flex;align-items:center;justify-content:center;height:40px;padding:0 22px;font-size:12px;font-weight:700;text-transform:uppercase;text-decoration:none;letter-spacing:-.1px}
  .dark{background:#09090b;color:#fff}.light{background:#fff;color:#09090b}
  footer{height:64px;display:flex;align-items:center;justify-content:center;font-size:13px;color:#52525b}
  @media (max-width:1023px){.count{gap:8px}.count div{min-width:0;flex:1;padding:12px 4px}.count b{font-size:30px}.count span{font-size:10px}main{padding:12px}h1{font-size:44px}p.lead{font-size:16px}.hero{min-height:calc(100vh - 72px - 24px - 64px)}}
</style>
</head>
<body>
<header><span class="logo">SAJAM</span></header>
<main>
  <section class="hero">
    <div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>
    <div class="in">
      <h1>Nova godina, nove knjige</h1>
      <div class="count" id="count" aria-live="polite">
        <div><b id="d">–</b><span>dana</span></div>
        <div><b id="h">–</b><span>sati</span></div>
        <div><b id="m">–</b><span>minuta</span></div>
        <div><b id="s">–</b><span>sekundi</span></div>
      </div>
      <p class="date">Otvaramo 1. januara 2027. u ponoć</p>
      <p class="lead">Sajam otvara vrata za Novu godinu: knjige, muzika, igre, mange, stripovi i oprema na jednom mestu. Prodaj ono što ti više ne treba i pronađi ono što tražiš.</p>
      <div class="links">
        <a class="dark" href="${SOCIAL_LINKS.instagram}" target="_blank" rel="noopener">Prati nas na Instagramu</a>
        <a class="light" href="${SOCIAL_LINKS.facebook}" target="_blank" rel="noopener">Facebook</a>
      </div>
    </div>
  </section>
</main>
<script>
  // Lansiranje: 1. 1. 2027. u 00:00 po Beogradu (V, 24. 12. 2026).
  var LAUNCH = Date.parse("2027-01-01T00:00:00+01:00");
  function pad(n){return n<10?"0"+n:""+n}
  function tick(){
    var left = Math.max(0, LAUNCH - Date.now());
    if (left === 0) { document.getElementById("count").style.display="none"; document.querySelector(".date").textContent="Sajam je otvoren! Osveži stranicu."; return; }
    var t = Math.floor(left/1000);
    document.getElementById("d").textContent = Math.floor(t/86400);
    document.getElementById("h").textContent = pad(Math.floor(t%86400/3600));
    document.getElementById("m").textContent = pad(Math.floor(t%3600/60));
    document.getElementById("s").textContent = pad(t%60);
    setTimeout(tick, 1000 - Date.now()%1000);
  }
  tick();
</script>
<footer>Sajam · Napravi mesta za još knjiga</footer>
</body>
</html>`;
}
