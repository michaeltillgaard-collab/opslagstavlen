const K = window.KONFIG, $ = id => document.getElementById(id);
const harFirebase = typeof firebase !== "undefined";
if (harFirebase) firebase.initializeApp(K.firebase);
const auth = harFirebase ? firebase.auth() : null;
const SIDEURL = location.href.split("#")[0].split("?")[0];

const KAT = {
  vigtigt: "Vigtigt",
  arrangement: "Arrangement",
  vedligehold: "Vedligehold",
  info: "Information"
};

let opslag = [], filter = "alle", kode = false, rolleNavn = null, bruger = null;
let valgte = [], eksist = [], redigerId = null, kontakter = [], kred = null, sideNr = 1;
let aktiviteter = {}, albums = [], redListe = [];

const PR_SIDE = 10;
const CACHE_KEY = "strandhusene_cache_v1";
let cacheTid = 0, opslagCacheTid = 0, harCache = false, netFejl = false, liveHentet = false;
const harLive = { opslag: false, aktiviteter: false, kontakter: false, albums: false, redListe: false };

const lavTid = ms => ms ? { toMillis: () => ms, toDate: () => new Date(ms) } : null;
const tilMs = ts => ts && typeof ts.toMillis === "function" ? ts.toMillis() : (typeof ts === "number" ? ts : 0);

function formaterCacheTid(ms) {
  if (!ms) return "";
  const d = new Date(ms);
  const tid = String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0");
  const nu = new Date();
  if (d.getFullYear() === nu.getFullYear() && d.getMonth() === nu.getMonth() && d.getDate() === nu.getDate()) {
    return "kl. " + tid;
  }
  return "d. " + d.toLocaleDateString("da-DK", { day: "numeric", month: "short" }) + " kl. " + tid;
}

function gemLokalCache(kilde) {
  try {
    let gammel = {};
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") gammel = parsed;
      }
    } catch (e) {}

    cacheTid = Date.now();
    if (kilde === "opslag") opslagCacheTid = cacheTid;
    else if (!opslagCacheTid && typeof gammel.opslagTid === "number") opslagCacheTid = gammel.opslagTid;

    const pakOpslag = xs => xs.map(o => ({
      ...o,
      oprettet: undefined,
      redigeret: undefined,
      oprettetMs: tilMs(o.oprettet),
      redigeretMs: tilMs(o.redigeret)
    }));
    const pakAlbums = xs => xs.map(a => ({
      ...a,
      oprettet: undefined,
      oprettetMs: tilMs(a.oprettet)
    }));

    const naesteOpslag = (harLive.opslag || opslag.length) ? pakOpslag(opslag) : (Array.isArray(gammel.opslag) ? gammel.opslag : []);
    const naesteAkt = (harLive.aktiviteter || Object.keys(aktiviteter).length) ? aktiviteter : (gammel.aktiviteter && typeof gammel.aktiviteter === "object" ? gammel.aktiviteter : {});
    const naesteKont = (harLive.kontakter || kontakter.length) ? kontakter : (Array.isArray(gammel.kontakter) ? gammel.kontakter : []);
    const naesteAlbums = (harLive.albums || albums.length) ? pakAlbums(albums) : (Array.isArray(gammel.albums) ? gammel.albums : []);
    const naesteRed = (harLive.redListe || redListe.length) ? redListe : (Array.isArray(gammel.redListe) ? gammel.redListe : []);

    harCache = !!(naesteOpslag.length || Object.keys(naesteAkt).length || naesteKont.length || naesteAlbums.length);

    const byg = (maxO, maxA) => JSON.stringify({
      v: 1,
      opdateret: cacheTid,
      opslagTid: opslagCacheTid,
      opslag: maxO ? naesteOpslag.slice(0, maxO) : naesteOpslag,
      aktiviteter: naesteAkt,
      kontakter: naesteKont,
      albums: maxA ? naesteAlbums.slice(0, maxA) : naesteAlbums,
      redListe: naesteRed
    });
    try { localStorage.setItem(CACHE_KEY, byg()); } catch (e) { localStorage.setItem(CACHE_KEY, byg(60, 20)); }
  } catch (e) {}
}

function indlaesLokalCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return false;
    const c = JSON.parse(raw);
    if (!c || typeof c !== "object") return false;
    if (Array.isArray(c.opslag)) {
      opslag = c.opslag.map(o => ({
        ...o,
        oprettet: lavTid(o.oprettetMs),
        redigeret: lavTid(o.redigeretMs)
      }));
    }
    if (c.aktiviteter && typeof c.aktiviteter === "object") aktiviteter = c.aktiviteter;
    if (Array.isArray(c.kontakter)) kontakter = c.kontakter;
    if (Array.isArray(c.albums)) {
      albums = c.albums.map(a => ({ ...a, oprettet: lavTid(a.oprettetMs) }));
    }
    if (Array.isArray(c.redListe)) redListe = c.redListe;
    cacheTid = typeof c.opdateret === "number" ? c.opdateret : 0;
    opslagCacheTid = typeof c.opslagTid === "number"
      ? c.opslagTid
      : (opslag.length && cacheTid ? cacheTid : 0);
    harCache = !!(opslag.length || Object.keys(aktiviteter).length || kontakter.length || albums.length);
    return harCache;
  } catch (e) {
    return false;
  }
}

function opdaterNet() {
  const b = $("offlineBanner");
  if (!b) return;
  const offline = !navigator.onLine || netFejl || !harFirebase;
  if (!offline) { b.hidden = true; return; }
  b.hidden = false;
  b.textContent = "";
  const tid = opslagCacheTid || (opslag.length ? cacheTid : 0);
  if (opslag.length && tid) {
    b.append(
      el("b", "", "Du ser senest hentede opslag fra " + formaterCacheTid(tid)),
      document.createTextNode(" — opdaterer når der er net igen")
    );
  } else if (harCache) {
    b.append(
      el("b", "", "Ingen internetforbindelse"),
      document.createTextNode(" – opslagene var ikke hentet endnu. Åbn appen én gang med net for at gemme dem til offline-brug.")
    );
  } else {
    b.append(
      el("b", "", "Ingen internetforbindelse"),
      document.createTextNode(" – nye opslag hentes automatisk, når du er online igen.")
    );
  }
  if (!liveHentet) $("opd").innerHTML = '<span class="dot off"></span>Offline';
}

addEventListener("online", () => { netFejl = false; opdaterNet(); });
addEventListener("offline", opdaterNet);

async function api(b) {
  const u = auth ? auth.currentUser : null;
  if (u) b.idtoken = await u.getIdToken();
  return fetch(K.apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(b)
  });
}

function el(tag, cls, txt) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (txt != null) e.textContent = txt;
  return e;
}

const dato = ts => ts ? ts.toDate().toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" }) : "nu";
const idag = () => {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
};

function komprimer(fil) {
  return new Promise((ok, fejl) => {
    const u = URL.createObjectURL(fil), i = new Image();
    i.onload = () => {
      URL.revokeObjectURL(u);
      const sk = Math.min(1, 1600 / Math.max(i.width, i.height)), c = document.createElement("canvas");
      c.width = Math.round(i.width * sk); c.height = Math.round(i.height * sk);
      const cx = c.getContext("2d"); cx.fillStyle = "#fff"; cx.fillRect(0, 0, c.width, c.height); cx.drawImage(i, 0, 0, c.width, c.height);
      let d; for (const q of [.8, .6, .45]) { d = c.toDataURL("image/jpeg", q); if (d.length < 1.8e6) break; }
      d.length < 1.9e6 ? ok(d) : fejl(new Error("Billedet er for stort."));
    };
    i.onerror = () => { URL.revokeObjectURL(u); fejl(new Error("Billedet kunne ikke læses.")); };
    i.src = u;
  });
}

function authFejl(x) {
  const c = (x && x.code) || "";
  if (["auth/invalid-credential", "auth/wrong-password", "auth/user-not-found", "auth/invalid-login-credentials"].includes(c)) return "Forkert e-mailadresse eller adgangskode.";
  if (c === "auth/invalid-email") return "Ugyldig e-mailadresse.";
  if (c === "auth/too-many-requests") return 'For mange forsøg. Vent lidt, eller vælg "Glemt adgangskode?".';
  if (c === "auth/network-request-failed") return "Ingen forbindelse til serveren.";
  if (c === "auth/user-disabled") return "Kontoen er spærret.";
  if (c === "auth/weak-password") return "Adgangskoden er for svag.";
  if (c === "auth/requires-recent-login") return "Log ind igen, og prøv så igen.";
  return "Der opstod en fejl. Prøv igen.";
}

/* Skriftstørrelse */
function fs(v) {
  document.documentElement.className = v;
  document.querySelectorAll("[data-fs]").forEach(b => b.classList.toggle("on", b.dataset.fs === v));
  try { localStorage.setItem("fs", v); } catch (e) {}
}
document.querySelector(".fs").onclick = e => { if (e.target.dataset.fs !== undefined) fs(e.target.dataset.fs); };
try { fs(localStorage.getItem("fs") || ""); } catch (e) {}

/* Udskriv, del, hjælp, privatliv og fotovisning */
function rydPrint() {
  document.body.classList.remove("printing-single", "printing-guide");
  document.querySelectorAll("article.print-target").forEach(el => el.classList.remove("print-target"));
}
window.addEventListener("afterprint", rydPrint);

function udskrivOpslag(a) {
  rydPrint();
  a.querySelectorAll("img[loading='lazy']").forEach(img => { img.loading = "eager"; });
  a.classList.add("print-target");
  document.body.classList.add("printing-single");
  window.print();
}

function delTekst(o) {
  const linjer = [o.titel || "Opslag fra Strandhusene"];
  if (o.arrangement && o.arrangement.dato) {
    const d = new Date(o.arrangement.dato + "T12:00:00");
    let dt = d.toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    dt = dt.charAt(0).toUpperCase() + dt.slice(1) + (o.arrangement.tid ? " kl. " + o.arrangement.tid.replace(":", ".") : "");
    linjer.push("Dato: " + dt);
    if (o.arrangement.sted) linjer.push("Sted: " + o.arrangement.sted);
  }
  if (o.tekst) linjer.push("", o.tekst);
  if (o.afsender) linjer.push("", "Fra: " + o.afsender);
  linjer.push("", "Se opslagstavlen: " + SIDEURL);
  return linjer.join("\n");
}

async function kopierTekst(tekst) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(tekst);
    return;
  }
  const ta = document.createElement("textarea");
  ta.value = tekst; ta.style.position = "fixed"; ta.style.opacity = "0";
  document.body.append(ta); ta.select(); document.execCommand("copy"); ta.remove();
}

function aabnDel(o) {
  const tekst = delTekst(o);
  const emne = "Opslag fra Strandhusene: " + (o.titel || "");
  $("delTitel").textContent = o.titel || "Opslag";
  $("delStatus").textContent = "";
  $("delSms").href = "sms:?body=" + encodeURIComponent(tekst);
  $("delMail").href = "mailto:?subject=" + encodeURIComponent(emne) + "&body=" + encodeURIComponent(tekst);
  $("delKopier").onclick = async () => {
    try {
      await kopierTekst(tekst);
      $("delStatus").textContent = "Teksten er kopieret – du kan nu sætte den ind i en SMS eller mail.";
    } catch (e) {
      $("delStatus").textContent = "Kunne ikke kopiere automatisk. Brug SMS- eller e-mailknappen ovenfor.";
    }
  };
  const harNative = typeof navigator.share === "function";
  $("delNative").hidden = !harNative;
  $("delNative").onclick = async () => {
    try {
      await navigator.share({ title: emne, text: tekst, url: SIDEURL });
      $("delDialog").close();
    } catch (e) {
      if (e && e.name !== "AbortError") $("delStatus").textContent = "Deling blev ikke gennemført på denne enhed.";
    }
  };
  $("delDialog").showModal();
}
$("delLuk").onclick = () => $("delDialog").close();
$("delDialog").onclick = e => { if (e.target === $("delDialog")) $("delDialog").close(); };

$("omdata").onclick = () => {
  $("pa").textContent = K.dataansvarlig || "[dataansvarlig udfyldes i config.js]";
  $("pk").textContent = K.kontakt || "[kontaktoplysninger udfyldes i config.js]";
  $("privat").showModal();
  $("privat").scrollTop = 0;
  requestAnimationFrame(() => { $("privat").scrollTop = 0; });
};
$("privatluk").onclick = () => $("privat").close();

function aabnHjaelp() {
  $("hjaelpDialog").showModal();
  $("hjaelpDialog").scrollTop = 0;
  requestAnimationFrame(() => { $("hjaelpDialog").scrollTop = 0; $("hjaelpOverskrift").focus(); });
}
$("hjaelpTop").onclick = aabnHjaelp;
$("hjaelpBund").onclick = aabnHjaelp;
$("hjaelpLuk").onclick = () => $("hjaelpDialog").close();
$("hjaelpDialog").onclick = e => { if (e.target === $("hjaelpDialog")) $("hjaelpDialog").close(); };
$("hjaelpPrint").onclick = () => {
  rydPrint();
  document.body.classList.add("printing-guide");
  window.print();
};

$("luk").onclick = () => $("foto").close();
$("foto").onclick = e => { if (e.target === $("foto")) $("foto").close(); };
