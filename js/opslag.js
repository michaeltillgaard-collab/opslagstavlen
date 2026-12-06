const KAT_IKONER = {
  vigtigt: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
  arrangement: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
  vedligehold: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`,
  info: `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`
};

/* Skift ikon i redaktørformular ved valg af kategori */
(function initKategoriIkon() {
  const ikoner = {
    vigtigt: `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    arrangement: `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
    vedligehold: `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`,
    info: `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`
  };
  const skiftIkon = (valg) => {
    const elIkon = $("k-ikon");
    if (elIkon) elIkon.innerHTML = ikoner[valg] || ikoner.info;
  };
  const drop = $("k");
  if (drop) {
    drop.addEventListener("change", (e) => skiftIkon(e.target.value));
    skiftIkon(drop.value);
  }
})();

/* "Nyt"-markering: husker på denne enhed, hvilke opslag der er set */
let sete = null;
try { const x = localStorage.getItem("sete"); sete = x ? JSON.parse(x) : null; } catch (e) {}
const foerste = !sete || typeof sete !== "object";
if (foerste) sete = {};
let baseret = false;
const markering = {}, timere = new Map();
const gemSete = () => {
  try {
    const k = Object.keys(sete);
    if (k.length > 300) k.slice(0, k.length - 300).forEach(i => delete sete[i]);
    localStorage.setItem("sete", JSON.stringify(sete));
  } catch (e) {}
};
const ver = o => o.redigeret && o.redigeret.toMillis ? o.redigeret.toMillis() : 0;
const nok = o => o.id + ":" + ver(o);
const obs = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
  const a = e.target;
  if (e.isIntersecting) { timere.set(a, setTimeout(() => { sete[a.dataset.id] = +a.dataset.ver; gemSete(); }, 1500)); }
  else { clearTimeout(timere.get(a)); timere.delete(a); }
}), { threshold: .15 }) : null;

const erArkiveret = o => o.arkiveret === true || (typeof o.skjulEfter === "string" && /^\d{4}-\d{2}-\d{2}$/.test(o.skjulEfter) && o.skjulEfter < idag());

function marker() {
  const graense = Date.now() - 7 * 24 * 60 * 60 * 1000;
  opslag.forEach(o => {
    const k = nok(o);
    if (!(k in markering)) {
      const v = sete[o.id];
      if (erArkiveret(o)) { markering[k] = ""; return; }
      const oprettetTid = o.oprettet && o.oprettet.toMillis ? o.oprettet.toMillis() : 0;
      if (v === undefined) markering[k] = (oprettetTid > graense) ? "NYT" : "";
      else markering[k] = (ver(o) > v) ? "RETTET" : "";
    }
  });
  const aktiveOpslag = opslag.filter(o => !erArkiveret(o));
  const n = aktiveOpslag.filter(o => markering[nok(o)]).length;
  $("nye").hidden = !n;
  $("nye").innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:6px;"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>` + n + (n === 1 ? " nyt opslag" : " nye opslag") + " – tryk for at se";
}

function udvalg() {
  const q = $("s").value.toLowerCase();
  return opslag.filter(o => {
    const ark = erArkiveret(o);
    if (filter === "arkiv") {
      return ark && [o.titel, o.tekst, o.afsender].some(x => (x || "").toLowerCase().includes(q));
    }
    return !ark &&
      (filter === "alle" || o.kategori === filter) &&
      [o.titel, o.tekst, o.afsender].some(x => (x || "").toLowerCase().includes(q));
  }).sort((a, b) => {
    const fast = (b.fastgjort ? 1 : 0) - (a.fastgjort ? 1 : 0);
    if (fast !== 0) return fast;
    const r1 = a.raekkefoelge !== undefined ? a.raekkefoelge : 999999;
    const r2 = b.raekkefoelge !== undefined ? b.raekkefoelge : 999999;
    if (r1 !== r2) return r2 - r1;
    const d1 = a.oprettet && a.oprettet.toMillis ? a.oprettet.toMillis() : 0;
    const d2 = b.oprettet && b.oprettet.toMillis ? b.oprettet.toMillis() : 0;
    return d2 - d1;
  });
}

function pager(n) {
  $("pager").hidden = n < 2;
  if (n < 2) return;
  $("pf").disabled = sideNr <= 1;
  $("pn").disabled = sideNr >= n;
  $("pt").textContent = "Side " + sideNr + " af " + n;
}
$("pf").onclick = () => { sideNr--; vis(); scrollTo({ top: 0, behavior: "smooth" }); };
$("pn").onclick = () => { sideNr++; vis(); scrollTo({ top: 0, behavior: "smooth" }); };

function arrBox(o) {
  const r = o.arrangement, d = new Date(r.dato + "T12:00:00");
  let forbi;
  if (r.tid) {
    const start = new Date(r.dato + "T" + r.tid + ":00");
    forbi = start.getTime() + 3600000 < Date.now();
  } else {
    forbi = r.dato < idag();
  }
  let t = d.toLocaleDateString("da-DK", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  t = t.charAt(0).toUpperCase() + t.slice(1) + (r.tid ? " kl. " + r.tid.replace(":", ".") : "");
  const b = el("div", "arr" + (forbi ? " forbi" : ""));
  const ikonDato = forbi
    ? `<svg viewBox="0 0 24 24" width="16" height="16" stroke="#065f46" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><polyline points="20 6 9 17 4 12"></polyline></svg>`
    : `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`;
  const dDiv = el("div", "dato");
  dDiv.innerHTML = ikonDato;
  dDiv.append(document.createTextNode((forbi ? "Afholdt: " : "") + t));
  b.append(dDiv);
  if (r.sted) {
    const sDiv = el("div", "sted");
    sDiv.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`;
    sDiv.append(document.createTextNode(String(r.sted)));
    b.append(sDiv);
  }
  if (!forbi) {
    const k = el("button", "kal lys2");
    k.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:6px;"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> Tilføj til kalender`;
    k.onclick = () => ics(o);
    b.append(k);
  }
  return b;
}

function ics(o) {
  const r = o.arrangement, e = x => String(x || "").replace(/\\/g, "\\\\").replace(/[;,]/g, "\\$&").replace(/\r?\n/g, "\\n"),
    p2 = n => String(n).padStart(2, "0"), ymd = x => x.getFullYear() + p2(x.getMonth() + 1) + p2(x.getDate()),
    nu = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  let start, slut;
  if (r.tid) {
    const x = new Date(r.dato + "T" + r.tid + ":00"), y = new Date(x.getTime() + 36e5);
    start = "DTSTART:" + ymd(x) + "T" + p2(x.getHours()) + p2(x.getMinutes()) + "00";
    slut = "DTEND:" + ymd(y) + "T" + p2(y.getHours()) + p2(y.getMinutes()) + "00";
  } else {
    const x = new Date(r.dato + "T12:00:00"), y = new Date(x.getTime() + 864e5);
    start = "DTSTART;VALUE=DATE:" + ymd(x); slut = "DTEND;VALUE=DATE:" + ymd(y);
  }
  const l = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Afdeling 55 Strandhusene//Opslagstavle//DA", "BEGIN:VEVENT", "UID:" + o.id + "@strandhusene",
    "DTSTAMP:" + nu, start, slut, "SUMMARY:" + e(o.titel), ...(r.sted ? ["LOCATION:" + e(r.sted)] : []), "DESCRIPTION:" + e((o.tekst || "").slice(0, 500)), "END:VEVENT", "END:VCALENDAR"];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([l.join("\r\n")], { type: "text/calendar;charset=utf-8" }));
  a.download = "arrangement.ics"; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function vis() {
  const l = $("liste");
  marker();
  const v = udvalg();
  if (!v.length) {
    $("pager").hidden = true;
    const tomTekst = opslag.length
      ? "Ingen opslag matcher søgningen."
      : ((!navigator.onLine || netFejl || !harFirebase)
        ? "Ingen internetforbindelse og ingen gemte opslag på denne enhed endnu."
        : "Der er ingen opslag endnu.");
    l.replaceChildren(el("p", "tom", tomTekst));
    return;
  }
  const sider = Math.ceil(v.length / PR_SIDE);
  if (sideNr > sider) sideNr = sider;
  if (sideNr < 1) sideNr = 1;
  pager(sider);
  l.replaceChildren(...v.slice((sideNr - 1) * PR_SIDE, sideNr * PR_SIDE).map(o => {
    const mk = markering[nok(o)], a = el("article", (o.fastgjort ? "pin " : "") + (mk ? "ny " : "") + "k-" + (o.kategori || "info"));
    a.dataset.id = o.id; a.dataset.ver = ver(o);
    if (o.fastgjort) {
      const pDiv = el("div", "pt");
      pDiv.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>Fastgjort`;
      a.append(pDiv);
    }
    if (erArkiveret(o)) {
      const aDiv = el("div", "pt");
      aDiv.innerHTML = `<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><polyline points="21 8 21 21 3 21 3 8"></polyline><rect x="1" y="3" width="22" height="5"></rect><line x1="10" y1="12" x2="14" y2="12"></line></svg>Arkiveret`;
      a.append(aDiv);
    }
    const m = el("div", "meta");
    const ikon = KAT_IKONER[o.kategori] || KAT_IKONER.info;
    const sIkon = el("span");
    sIkon.innerHTML = ikon;
    sIkon.style.display = "inline-flex";
    sIkon.style.alignItems = "center";
    sIkon.style.marginRight = "4px";
    const venstre = el("span");
    venstre.style.display = "inline-flex";
    venstre.style.alignItems = "center";
    venstre.append(sIkon, el("span", "", "Oprettet d. " + dato(o.oprettet) + (o.redigeret ? " (rettet d. " + dato(o.redigeret) + ")" : "")));
    m.append(el("span", "badge", ""), venstre, el("span", "", "Fra: " + (o.afsender || "")));
    if (mk) m.firstChild.prepend(el("span", "nyt" + (mk === "RETTET" ? " rettet" : ""), mk));
    a.append(m, el("h3", "", o.titel));
    a.append(el("p", "", o.tekst));
    if (o.arrangement && o.arrangement.dato) a.append(arrBox(o));
    const bl = (o.billeder || []).filter(x => x && typeof x.url === "string" && x.url.startsWith("https://firebasestorage.googleapis.com/"));
    if (bl.length) {
      const g = el("div", "fotos");
      bl.forEach(x => {
        const i = document.createElement("img");
        i.src = x.url; i.loading = "lazy"; i.alt = "Billede til opslaget: " + (o.titel || "");
        i.onclick = () => { $("stor").src = x.url; $("stor").alt = i.alt; $("foto").showModal(); };
        g.append(i);
      });
      a.append(g);
    }
    const aktDiv = el("div", "opslag-akt");
    const printBtn = el("button", "print-btn");
    printBtn.type = "button";
    printBtn.setAttribute("aria-label", "Udskriv opslag: " + (o.titel || ""));
    printBtn.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg><span>Udskriv</span>`;
    printBtn.onclick = () => udskrivOpslag(a);
    const delBtn = el("button", "del-btn");
    delBtn.type = "button";
    delBtn.setAttribute("aria-label", "Del opslag: " + (o.titel || ""));
    delBtn.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg><span>Del</span>`;
    delBtn.onclick = () => aabnDel(o);
    aktDiv.append(printBtn, delBtn);
    a.append(aktDiv);
    if (kode && o.skjulEfter && !erArkiveret(o)) {
      const sd = new Date(o.skjulEfter + "T12:00:00");
      const skInfo = el("p", "status", "Skjules automatisk efter d. " + sd.toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" }));
      skInfo.style.fontSize = ".8rem";
      skInfo.style.color = "#64748b";
      a.append(skInfo);
    }
    if (kode) {
      const d = el("div", "slet");
      const op = el("button", "lys");
      op.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:4px;"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg><span style="display:block; font-size:0.75rem; line-height:1;">Flyt<br>op</span>`;
      const ned = el("button", "lys");
      ned.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:4px;"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg><span style="display:block; font-size:0.75rem; line-height:1;">Flyt<br>ned</span>`;
      op.onclick = () => flytOpslag(o.id, "op");
      ned.onclick = () => flytOpslag(o.id, "ned");
      d.append(op, ned);
      const r = el("button", "ret");
      r.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:4px;"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg><span style="display:block; font-size:0.75rem; line-height:1;">Ret<br>opslag</span>`;
      const b = el("button", "fare");
      b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:4px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg><span style="display:block; font-size:0.75rem; line-height:1;">Slet<br>opslag</span>`;
      r.onclick = () => { if (typeof window.startRet === "function") window.startRet(o); };
      b.onclick = () => slet(o.id);
      d.append(r, b);
      a.append(d);
    }
    return a;
  }));
  if (obs) { obs.disconnect(); l.querySelectorAll("article").forEach(a => obs.observe(a)); }
}

$("s").oninput = () => { sideNr = 1; vis(); };
$("chips").onclick = e => {
  const f = e.target.dataset.f;
  if (!f) return;
  filter = f; sideNr = 1;
  [...$("chips").children].forEach(b => b.classList.toggle("on", b.dataset.f === f));
  vis();
};
$("nye").onclick = () => {
  $("s").value = ""; filter = "alle";
  [...$("chips").children].forEach(b => b.classList.toggle("on", b.dataset.f === "alle"));
  const i = udvalg().findIndex(o => markering[nok(o)]);
  sideNr = i < 0 ? 1 : Math.floor(i / PR_SIDE) + 1;
  vis();
  const a = document.querySelector("article.ny");
  if (a) a.scrollIntoView({ behavior: "smooth", block: "start" });
};

/* Redigering og oprettelse af opslag */
function visD() { $("dbox").hidden = !$("harD").checked; }
function visSkjul() {
  $("skjulbox").hidden = !$("harSkjul").checked;
  if ($("harSkjul").checked && !$("skjulDato").value && $("harD").checked && $("ad").value) {
    $("skjulDato").value = $("ad").value;
  }
}
$("harSkjul").onchange = visSkjul;
$("harD").onchange = visD;
$("rydDato").onclick = () => {
  $("harD").checked = false;
  $("ad").value = ""; $("at").value = ""; $("as").value = "";
  visD();
};

function prev() {
  const mk = (src, alt, fjern) => {
    const w = el("div"), i = document.createElement("img"), b = el("button", "", "Fjern");
    i.src = src; i.alt = alt; b.type = "button"; b.onclick = fjern; w.append(i, b); return w;
  };
  $("prev").replaceChildren(
    ...eksist.map((x, n) => mk(x.url, "Eksisterende billede " + (n + 1), () => { eksist.splice(n, 1); prev(); })),
    ...valgte.map((d, n) => mk(d, "Valgt billede " + (n + 1), () => { valgte.splice(n, 1); prev(); }))
  );
}

window.startRet = function (o) {
  redigerId = o.id; eksist = (o.billeder || []).filter(x => x && x.sti && x.url); valgte = [];
  $("t").value = o.titel || ""; $("b").value = o.tekst || ""; $("a").value = o.afsender || ""; $("k").value = o.kategori || "info";
  $("f").checked = !!o.fastgjort;
  $("ark").checked = !!o.arkiveret;
  $("harSkjul").checked = !!o.skjulEfter; $("skjulDato").value = o.skjulEfter || ""; visSkjul();
  $("p").checked = false;
  const ar = o.arrangement; $("harD").checked = !!ar; $("ad").value = ar ? ar.dato : ""; $("at").value = ar && ar.tid ? ar.tid : ""; $("as").value = ar && ar.sted ? ar.sted : ""; visD();
  $("ah").textContent = "Ret opslag"; $("udgiv").textContent = "Gem ændringer"; $("annuller2").hidden = false;
  $("afejl").textContent = ""; prev(); $("admin").scrollIntoView({ behavior: "smooth" });
};

window.stopRet = function () {
  redigerId = null; eksist = []; valgte = [];
  $("t").value = ""; $("a").value = ""; $("b").value = "";
  $("f").checked = false; $("ark").checked = false;
  $("harSkjul").checked = false; $("skjulDato").value = ""; visSkjul();
  $("p").checked = true;
  $("harD").checked = false; $("ad").value = ""; $("at").value = ""; $("as").value = ""; visD();
  $("ah").textContent = "Opret nyt opslag (kun redaktører)"; $("udgiv").textContent = "Udgiv opslag"; $("annuller2").hidden = true; prev();
};
$("annuller2").onclick = stopRet;

$("fil").onchange = async e => {
  const fl = [...e.target.files].slice(0, 4 - valgte.length - eksist.length);
  e.target.value = "";
  if (!fl.length) { $("afejl").textContent = "Der kan højst vælges 4 billeder."; return; }
  $("afejl").textContent = "Forbereder billeder …";
  try { for (const f of fl) valgte.push(await komprimer(f)); $("afejl").textContent = ""; }
  catch (x) { $("afejl").textContent = x.message; }
  prev();
};

$("udgiv").onclick = async () => {
  const harD = $("harD").checked;
  const harSkjul = $("harSkjul").checked;
  const b = {
    handling: redigerId ? "ret" : "opret",
    dato: harD ? $("ad").value : "",
    tid: harD ? $("at").value : "",
    sted: harD ? $("as").value.trim() : "",
    titel: $("t").value.trim(),
    tekst: $("b").value.trim(),
    afsender: $("a").value.trim(),
    kategori: $("k").value,
    fastgjort: $("f").checked,
    arkiveret: $("ark").checked,
    skjulEfter: harSkjul ? $("skjulDato").value : "",
    push: $("p").checked,
    billeder: valgte
  };
  if (redigerId) { b.id = redigerId; b.behold = eksist.map(x => x.sti); }
  if (!b.titel || !b.tekst || !b.afsender) { $("afejl").textContent = "Udfyld overskrift, afsender og besked."; return; }
  if (harD && !b.dato) { $("afejl").textContent = "Vælg en dato, eller fjern fluebenet ved dato."; return; }
  if (harSkjul && !b.skjulEfter) { $("afejl").textContent = "Vælg en dato for automatisk skjul, eller fjern fluebenet."; return; }

  $("udgiv").disabled = true;
  $("afejl").textContent = "Udgiver …";
  try {
    const r = await api(b);
    if (r.status === 401) { $("afejl").textContent = ""; return udlogget(); }
    if (!r.ok) throw 0;
    const ret = !!redigerId;
    stopRet();
    $("afejl").textContent = ret ? "Ændringerne er gemt." : "Opslaget er udgivet.";
  } catch (x) {
    console.error("FANGET FEJL I UDGIV:", x);
    $("afejl").textContent = "Opslaget blev ikke udgivet. Prøv igen.";
  } finally {
    $("udgiv").disabled = false;
  }
};

let sletId = null;
function slet(id) {
  sletId = id;
  $("sletord").value = "";
  $("sletfejl").textContent = "";
  $("sletja").disabled = true;
  $("sletbekraeft").showModal();
  setTimeout(() => $("sletord").focus(), 100);
}
$("sletord").addEventListener("input", () => {
  $("sletja").disabled = $("sletord").value.trim().toUpperCase() !== "SLET";
});
$("sletannuller").onclick = () => { $("sletbekraeft").close(); sletId = null; };
$("sletja").onclick = async () => {
  if (!sletId) return;
  $("sletja").disabled = true;
  $("sletfejl").textContent = "Sletter …";
  try {
    const r = await api({ handling: "slet", id: sletId });
    if (r.status === 401) return udlogget();
    if (!r.ok) throw 0;
    $("sletbekraeft").close();
    sletId = null;
  } catch (x) {
    $("sletfejl").textContent = "Opslaget blev ikke slettet. Prøv igen.";
  }
};

async function flytOpslag(id, retning) {
  try {
    const r = await api({ handling: "flyt", id, retning });
    if (r.status === 401) return udlogget();
    if (!r.ok) throw 0;
  } catch (x) {
    alert("Kunne ikke flytte opslaget. Prøv igen.");
  }
}
