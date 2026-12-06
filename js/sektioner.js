/* ===== KONTAKTER ===== */
function visKontakt() {
  $("klist").replaceChildren(...(kontakter.length ? kontakter.map(c => {
    const k = el("div", "kort");
    k.append(el("b", "", c.navn || ""));
    if (c.rolle) k.append(el("div", "", c.rolle));
    if (c.tid) {
      const tidDiv = el("div", "status");
      tidDiv.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:4px;"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`;
      tidDiv.append(document.createTextNode(String(c.tid)));
      k.append(tidDiv);
    }
    if (c.telefon) {
      const a = el("a", "ring");
      a.href = "tel:" + c.telefon.replace(/[^\d+]/g, "");
      a.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:6px;"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`;
      a.append(document.createTextNode(" Ring " + c.telefon));
      k.append(a);
    }
    return k;
  }) : [el("p", "tom", "Der er ikke tilføjet kontaktoplysninger endnu.")]));
  $("kret").hidden = !kode || kred !== null;
  $("kedit").hidden = !kode || kred === null;
}

function kRows() {
  $("krow").replaceChildren(...kred.map((c, n) => {
    const d = el("div", "kort");
    const felt = (noegle, etik, ph, max, type) => {
      const l = el("label", "", etik), i = document.createElement("input");
      i.type = type || "text"; i.maxLength = max; i.placeholder = ph; i.value = c[noegle] || "";
      i.oninput = () => { c[noegle] = i.value; };
      l.append(i); return l;
    };
    const b = el("button", "fare", "Fjern denne kontakt");
    b.type = "button"; b.style.marginTop = ".8rem";
    b.onclick = () => { kred.splice(n, 1); kRows(); };
    d.append(
      felt("navn", "Navn", "fx Anna Hansen", 60),
      felt("rolle", "Funktion (valgfri)", "fx Formand", 60),
      felt("telefon", "Telefon", "fx 12 34 56 78", 30, "tel"),
      felt("tid", "Telefontid eller bemærkning (valgfri)", "fx Mandag til fredag kl. 8-9", 100),
      b
    );
    return d;
  }));
}

$("kret").onclick = () => { kred = JSON.parse(JSON.stringify(kontakter)); if (!kred.length) kred.push({}); $("kfejl").textContent = ""; kRows(); visKontakt(); };
$("kplus").onclick = () => { if (kred.length < 20) { kred.push({}); kRows(); } };
$("kannul").onclick = () => { kred = null; visKontakt(); };
$("kgem").onclick = async () => {
  const rk = kred.map(c => ({
    navn: (c.navn || "").trim(),
    rolle: (c.rolle || "").trim(),
    telefon: (c.telefon || "").trim(),
    tid: (c.tid || "").trim()
  })).filter(c => c.navn || c.rolle || c.telefon || c.tid);
  if (rk.some(c => !c.navn)) { $("kfejl").textContent = "Hver kontakt skal have et navn."; return; }
  $("kgem").disabled = true; $("kfejl").textContent = "Gemmer …";
  try {
    const r = await api({ handling: "kontakter", kontakter: rk });
    if (r.status === 401) { $("kgem").disabled = false; return udlogget(); }
    if (!r.ok) throw 0;
    kred = null; visKontakt();
  } catch (x) {
    $("kfejl").textContent = "Kunne ikke gemmes. Prøv igen.";
  }
  $("kgem").disabled = false;
};

/* ===== AKTIVITETER ===== */
function aktBlok(titel, tekst, accent) {
  const d = el("div", "akt-dag");
  if (accent) d.style.borderLeftColor = "var(--rav)";
  d.append(el("h3", "", titel), el("p", "", String(tekst)));
  return d;
}

function visAktiviteter() {
  const dage = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
  const navne = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
  const blokke = [];
  dage.forEach((d, i) => {
    if (aktiviteter[d]) blokke.push(aktBlok(navne[i], aktiviteter[d], false));
  });
  if (aktiviteter.andet) blokke.push(aktBlok("Andre planlagte aktiviteter", aktiviteter.andet, true));
  $("aktListe").replaceChildren(...(blokke.length ? blokke : [el("p", "tom", "Der er endnu ikke tilføjet aktiviteter.")]));
  $("aret").hidden = !(kode && $("aedit").hidden);
}

$("aret").onclick = () => {
  const dage = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lordag", "soendag", "andet"];
  dage.forEach(d => {
    const felt = $("a-" + d);
    if (felt) felt.value = aktiviteter[d] || "";
  });
  $("afejl2").textContent = "";
  $("aedit").hidden = false;
  $("aret").hidden = true;
};
$("akannul").onclick = () => { $("aedit").hidden = true; $("aret").hidden = false; };
$("akgem").onclick = async () => {
  const ny = {};
  ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lordag", "soendag", "andet"].forEach(d => {
    const felt = $("a-" + d);
    if (felt) {
      const v = felt.value.trim();
      if (v) ny[d] = v;
    }
  });
  $("akgem").disabled = true;
  $("afejl2").textContent = "Gemmer …";
  try {
    const r = await api({ handling: "aktiviteter", aktiviteter: ny });
    if (r.status === 401) { $("afejl2").textContent = ""; return udlogget(); }
    if (!r.ok) throw 0;
    $("aedit").hidden = true; $("aret").hidden = false; $("afejl2").textContent = "";
  } catch (e) {
    $("afejl2").textContent = "Kunne ikke gemme. Prøv igen.";
  } finally {
    $("akgem").disabled = false;
  }
};

/* ===== FOTOS ===== */
let fRedigerId = null, fValgte = [], fEksist = [];

function visFotos() {
  const l = $("fliste");
  if (!albums.length) {
    l.replaceChildren(el("p", "tom", "Der er endnu ikke oprettet fotoalbums."));
  } else {
    l.replaceChildren(...albums.map(a => {
      const k = el("div", "kort");
      k.append(el("b", "", a.titel || "(uden titel)"));
      if (a.dato) k.append(el("div", "", "📅 " + new Date(a.dato + "T12:00:00").toLocaleDateString("da-DK", { day: "numeric", month: "long", year: "numeric" })));
      if (a.tekst) k.append(el("p", "", a.tekst));
      const bl = (a.billeder || []).filter(x => x && typeof x.url === "string" && x.url.startsWith("https://firebasestorage.googleapis.com/"));
      if (bl.length) {
        const g = el("div", "fotos");
        bl.forEach(x => {
          const i = document.createElement("img");
          i.src = x.url; i.loading = "lazy"; i.alt = "Foto fra " + (a.titel || "album");
          i.onclick = () => { $("stor").src = x.url; $("stor").alt = i.alt; $("foto").showModal(); };
          g.append(i);
        });
        k.append(g);
      }
      if (kode) {
        const d = el("div", "slet");
        const r = el("button", "ret");
        r.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:4px;"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg><span style="display:block; font-size:0.75rem; line-height:1;">Ret<br>album</span>`;
        r.onclick = () => startFRed(a);
        const b = el("button", "fare");
        b.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom:4px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg><span style="display:block; font-size:0.75rem; line-height:1;">Slet<br>album</span>`;
        b.onclick = () => sletAlbum(a.id);
        d.append(r, b);
        k.append(d);
      }
      return k;
    }));
  }
  $("fAdmin").hidden = !kode || fRedigerId !== null;
}

window.startFRed = function (a) {
  fRedigerId = a.id;
  fEksist = (a.billeder || []).filter(x => x && x.sti && x.url);
  fValgte = [];
  $("ft").value = a.titel || ""; $("fb").value = a.tekst || ""; $("fd").value = a.dato || "";
  $("ffejl").textContent = ""; $("fh").textContent = "Ret fotoalbum"; $("fudgiv").textContent = "Gem ændringer";
  $("fannuller").hidden = false; $("fAdmin").hidden = false;
  fPrev();
  $("fAdmin").scrollIntoView({ behavior: "smooth" });
};

function stopFRed() {
  fRedigerId = null; fEksist = []; fValgte = [];
  $("ft").value = ""; $("fb").value = ""; $("fd").value = "";
  $("ffejl").textContent = ""; $("fh").textContent = "Opret nyt fotoalbum"; $("fudgiv").textContent = "Gem album";
  $("fannuller").hidden = true;
  fPrev();
  visFotos();
}

function fPrev() {
  const mk = (src, alt, fjern) => {
    const w = el("div"), i = document.createElement("img"), b = el("button", "", "Fjern");
    i.src = src; i.alt = alt; b.type = "button"; b.onclick = fjern; w.append(i, b); return w;
  };
  $("fprev").replaceChildren(
    ...fEksist.map((x, n) => mk(x.url, "Eksisterende billede " + (n + 1), () => { fEksist.splice(n, 1); fPrev(); })),
    ...fValgte.map((d, n) => mk(d, "Valgt billede " + (n + 1), () => { fValgte.splice(n, 1); fPrev(); }))
  );
}
$("fannuller").onclick = stopFRed;

$("ffil").onchange = async e => {
  const fl = [...e.target.files].slice(0, 12 - fValgte.length - fEksist.length);
  e.target.value = "";
  if (!fl.length) { $("ffejl").textContent = "Der kan højst vælges 12 billeder i alt."; return; }
  $("ffejl").textContent = "Forbereder billeder …";
  try { for (const f of fl) fValgte.push(await komprimer(f)); $("ffejl").textContent = ""; }
  catch (x) { $("ffejl").textContent = x.message; }
  fPrev();
};

$("fudgiv").onclick = async () => {
  const b = {
    handling: fRedigerId ? "retAlbum" : "opretAlbum",
    titel: $("ft").value.trim(),
    tekst: $("fb").value.trim(),
    dato: $("fd").value,
    billeder: fValgte
  };
  if (fRedigerId) { b.id = fRedigerId; b.behold = fEksist.map(x => x.sti); }
  if (!b.titel) { $("ffejl").textContent = "Skriv en titel på albummet."; return; }
  if (!b.billeder.length && !b.behold?.length) { $("ffejl").textContent = "Vælg mindst ét billede."; return; }
  $("fudgiv").disabled = true; $("ffejl").textContent = "Gemmer …";
  try {
    const r = await api(b);
    if (r.status === 401) { $("ffejl").textContent = ""; return udlogget(); }
    if (!r.ok) throw 0;
    stopFRed();
  } catch (x) {
    $("ffejl").textContent = "Albummet blev ikke gemt. Prøv igen.";
  } finally {
    $("fudgiv").disabled = false;
  }
};

async function sletAlbum(id) {
  if (!confirm("Er du sikker på, at du vil slette dette fotoalbum? Det kan ikke fortrydes.")) return;
  try {
    const r = await api({ handling: "sletAlbum", id });
    if (r.status === 401) return udlogget();
    if (!r.ok) throw 0;
  } catch (x) {
    alert("Albummet blev ikke slettet. Prøv igen.");
  }
}

/* ===== FANENAVIGATION, SWIPE & LAUNCH QUEUE ===== */
function initFaner() {
  function side() {
    const h = (location.hash || "").toLowerCase();
    const k = h === "#kontakt";
    const a = h === "#aktiviteter";
    const f = h === "#fotos";
    $("sideOpslag").hidden = k || a || f;
    $("sideKontakt").hidden = !k;
    $("sideAktiviteter").hidden = !a;
    $("sideFotos").hidden = !f;

    const fOpslag = $("fOpslag"), fKontakt = $("fKontakt"), fAktiviteter = $("fAktiviteter"), fFotos = $("fFotos");
    if (fOpslag) fOpslag.classList.toggle("on", !k && !a && !f);
    if (fKontakt) fKontakt.classList.toggle("on", k);
    if (fAktiviteter) fAktiviteter.classList.toggle("on", a);
    if (fFotos) fFotos.classList.toggle("on", f);

    const bOpslag = $("bOpslag"), bKontakt = $("bKontakt"), bAktiviteter = $("bAktiviteter"), bFotos = $("bFotos");
    if (bOpslag) bOpslag.classList.toggle("on", !k && !a && !f);
    if (bKontakt) bKontakt.classList.toggle("on", k);
    if (bAktiviteter) bAktiviteter.classList.toggle("on", a);
    if (bFotos) bFotos.classList.toggle("on", f);

    scrollTo(0, 0);
  }

  if ($("fOpslag")) $("fOpslag").onclick = () => { location.hash = "opslag"; };
  if ($("fAktiviteter")) $("fAktiviteter").onclick = () => { location.hash = "aktiviteter"; };
  if ($("fFotos")) $("fFotos").onclick = () => { location.hash = "fotos"; };
  if ($("fKontakt")) $("fKontakt").onclick = () => { location.hash = "kontakt"; };
  if ($("bOpslag")) $("bOpslag").onclick = () => { location.hash = "opslag"; };
  if ($("bAktiviteter")) $("bAktiviteter").onclick = () => { location.hash = "aktiviteter"; };
  if ($("bFotos")) $("bFotos").onclick = () => { location.hash = "fotos"; };
  if ($("bKontakt")) $("bKontakt").onclick = () => { location.hash = "kontakt"; };

  let touchstartX = 0, touchendX = 0, touchstartY = 0, swipeOK = false;
  const sw = 75;
  function checkSwipe() {
    if (touchendX < touchstartX - sw) {
      if (location.hash === "" || location.hash === "#opslag") location.hash = "aktiviteter";
      else if (location.hash === "#aktiviteter") location.hash = "fotos";
      else if (location.hash === "#fotos") location.hash = "kontakt";
    }
    if (touchendX > touchstartX + sw) {
      if (location.hash === "#kontakt") location.hash = "fotos";
      else if (location.hash === "#fotos") location.hash = "aktiviteter";
      else if (location.hash === "#aktiviteter") location.hash = "opslag";
    }
  }

  document.addEventListener("touchstart", e => {
    touchstartX = e.changedTouches[0].screenX;
    touchstartY = e.changedTouches[0].screenY;
    swipeOK = e.touches.length === 1
      && !document.querySelector("dialog[open]")
      && !(e.target.closest && e.target.closest("input,textarea,select"));
  }, { passive: true });

  document.addEventListener("touchend", e => {
    if (!swipeOK) return;
    swipeOK = false;
    touchendX = e.changedTouches[0].screenX;
    const dx = touchendX - touchstartX;
    const dy = e.changedTouches[0].screenY - touchstartY;
    if (Math.abs(dx) < 2 * Math.abs(dy)) return;
    checkSwipe();
  }, { passive: true });

  if ("launchQueue" in window) {
    window.launchQueue.setConsumer((launchParams) => {
      if (!launchParams || !launchParams.targetURL) return;
      try {
        const u = new URL(launchParams.targetURL);
        if (u.hash && u.hash !== location.hash) location.hash = u.hash;
        else side();
      } catch (e) {}
    });
  }

  addEventListener("hashchange", side);
  side();
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initFaner);
else initFaner();
