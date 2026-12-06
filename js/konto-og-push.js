/* ===== REDAKTØR-LOGIN & ADMIN ===== */
function rolle() {
  $("admin").hidden = !kode;
  $("konto").hidden = !kode;
  $("kadm").hidden = rolleNavn !== "admin";
  $("kemail").textContent = bruger ? bruger.email : "";
  $("rolle-top").hidden = !kode;

  if (kode) {
    $("rolle-bund").innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:6px;"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>Log ud`;
    $("subbar").hidden = false;
    $("rolletekst").innerHTML = "Logget ind som <b>redaktør</b>";
  } else {
    $("rolle-bund").innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:text-bottom; margin-right:6px;"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>Log ind som redaktør`;
    $("subbar").hidden = true;
  }

  vis();
  visKontakt();
  visAktiviteter();
  visFotos();
}

if (auth) auth.onAuthStateChanged(async u => {
  if (!u) { bruger = null; kode = false; rolleNavn = null; rolle(); return; }
  try {
    const r = await api({ handling: "jeg" });
    if (r.ok) { const d = await r.json(); bruger = u; kode = true; rolleNavn = d.rolle; rolle(); return; }
    if (r.status === 401 || r.status === 403) { bruger = null; kode = false; rolleNavn = null; rolle(); await auth.signOut(); return; }
  } catch (x) {}
  bruger = null; kode = false; rolleNavn = null; rolle();
});

$("rolle-top").onclick = () => {
  if (kode && auth) { auth.signOut(); scrollTo({ top: 0, behavior: "smooth" }); }
};
$("rolle-bund").onclick = () => {
  if (kode && auth) {
    auth.signOut();
    scrollTo({ top: 0, behavior: "smooth" });
  } else {
    $("lfejl").textContent = "";
    $("login").showModal();
  }
};
$("annuller").onclick = () => $("login").close();

$("lf").onsubmit = async e => {
  e.preventDefault();
  if (!auth) { $("lfejl").textContent = "Ingen forbindelse til login-tjenesten."; return; }
  $("lfejl").textContent = "Logger ind …";
  try {
    await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
    await auth.signInWithEmailAndPassword($("lemail").value.trim(), $("lkode").value);
    const r = await api({ handling: "logind" });
    if (!r.ok) {
      await auth.signOut();
      $("lfejl").textContent = (r.status === 401 || r.status === 403) ? "Denne konto er ikke oprettet som redaktør." : "Serverfejl. Prøv igen.";
      return;
    }
    $("lkode").value = ""; $("login").close();
    scrollTo({ top: 0, behavior: "smooth" });
  } catch (x) {
    $("lfejl").textContent = authFejl(x);
  }
};

$("glemt").onclick = async () => {
  const m = $("lemail").value.trim();
  if (!m) { $("lfejl").textContent = "Skriv din e-mailadresse ovenfor, og tryk så på Glemt adgangskode igen."; return; }
  if (!auth) { $("lfejl").textContent = "Ingen forbindelse til serveren."; return; }
  try {
    await auth.sendPasswordResetEmail(m, { url: SIDEURL });
    $("lfejl").textContent = "Hvis adressen er oprettet som redaktør, er der sendt en mail med et link til at vælge en ny adgangskode. Kig også i uønsket post.";
  } catch (x) {
    $("lfejl").textContent = authFejl(x);
  }
};

async function udlogget() {
  if (auth) await auth.signOut();
  scrollTo({ top: 0, behavior: "smooth" });
  alert("Din adgang er udløbet eller fjernet. Log ind igen.");
}

$("kskift").onclick = () => { ["sn0", "sn1", "sn2"].forEach(i => $(i).value = ""); $("sfejl").textContent = ""; $("skift").showModal(); };
$("sannul").onclick = () => $("skift").close();
$("skf").onsubmit = async e => {
  e.preventDefault();
  const u = auth ? auth.currentUser : null;
  if (!u) return;
  if ($("sn1").value.length < 8) { $("sfejl").textContent = "Den nye adgangskode skal være mindst 8 tegn."; return; }
  if ($("sn1").value !== $("sn2").value) { $("sfejl").textContent = "De to nye adgangskoder er ikke ens."; return; }
  $("sfejl").textContent = "Gemmer …";
  try {
    await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email, $("sn0").value));
    await u.updatePassword($("sn1").value);
    $("skift").close();
    alert("Adgangskoden er skiftet.");
  } catch (x) {
    $("sfejl").textContent = authFejl(x);
  }
};

const HAND = {
  redSynlig: "ændrede visning i kontaktlisten:",
  logind: "loggede ind",
  opret: "oprettede opslag",
  ret: "rettede opslag",
  slet: "slettede opslag",
  kontakter: "ændrede kontakter",
  redTilfoej: "tilføjede redaktør",
  redFjern: "fjernede redaktør"
};

async function styrData() {
  $("sred").textContent = "Henter …";
  try {
    const r = await api({ handling: "adminData" });
    if (r.status === 401) return udlogget();
    if (!r.ok) throw 0;
    const d = await r.json();
    $("sred").replaceChildren(...d.redaktorer.map(x => {
      const rk = el("div", "lr");
      const navn = x.navn ? x.navn + " " : "";
      rk.append(el("b", "", navn + "(" + x.email + ")"));
      rk.append(el("span", "", (x.rolle === "admin" ? " – administrator" : " – redaktør") + (x.synlig ? " – vises i kontaktlisten" : "")));
      const sb = el("button", "lys", x.synlig ? "Skjul i liste" : "Vis i liste");
      sb.type = "button"; sb.style.cssText = "margin-left:.6rem;min-height:2.2rem;font-size:.75rem";
      sb.onclick = async () => {
        try { const res = await api({ handling: "redSynlig", uid: x.uid, synlig: !x.synlig }); if (!res.ok) throw 0; styrData(); }
        catch (e) { $("stfejl").textContent = "Kunne ikke ændre."; }
      };
      rk.append(sb);
      if (!bruger || x.email !== bruger.email.toLowerCase()) {
        const b = el("button", "fare", "Fjern");
        b.type = "button"; b.style.marginLeft = ".6rem"; b.onclick = () => fjernRed(x);
        rk.append(b);
      }
      return rk;
    }));
    $("slog").replaceChildren(...(d.log.length ? d.log.map(x => el("div", "lr",
      new Date(x.tid).toLocaleString("da-DK", { dateStyle: "short", timeStyle: "short" }) + " – " + (x.navn || x.email) + " " + (HAND[x.handling] || x.handling) + (x.detalje ? ": " + x.detalje : "")
    )) : [el("p", "status", "Ingen log endnu.")]));
  } catch (x) {
    $("sred").textContent = "Kunne ikke hente. Prøv igen.";
  }
}

async function fjernRed(x) {
  if (!confirm("Fjern " + x.email + " som redaktør? Kontoen slettes, og personen kan ikke længere logge ind.")) return;
  try {
    const r = await api({ handling: "redFjern", uid: x.uid });
    if (!r.ok) throw 0;
    styrData();
  } catch (e) {
    $("stfejl").textContent = "Kunne ikke fjerne.";
  }
}

$("kadm").onclick = () => { $("stfejl").textContent = ""; $("styr").showModal(); styrData(); };
$("slukD").onclick = () => $("styr").close();
$("stilf").onclick = async () => {
  const navn = $("snavn").value.trim();
  const m = $("semail").value.trim().toLowerCase();
  if (!navn) { $("stfejl").textContent = "Skriv et navn."; return; }
  if (!m) { $("stfejl").textContent = "Skriv en e-mailadresse."; return; }
  $("stfejl").textContent = "Tilføjer …";
  try {
    const r = await api({
      handling: "redTilfoej",
      navn,
      email: m,
      admin: $("sadm").checked,
      synlig: $("ssyn").checked
    });
    if (r.status === 409) { $("stfejl").textContent = "Adressen er allerede redaktør."; return; }
    if (!r.ok) throw 0;
    await auth.sendPasswordResetEmail(m, { url: SIDEURL });
    $("snavn").value = ""; $("semail").value = ""; $("sadm").checked = false;
    $("stfejl").textContent = "Tilføjet. Der er sendt en mail til " + m + " med et link til at vælge adgangskode.";
    styrData();
  } catch (x) {
    $("stfejl").textContent = "Kunne ikke tilføje. Tjek e-mailadressen, og prøv igen.";
  }
};

function visRedMails() {
  $("lhjaelp").textContent = redListe.length
    ? "Kun redaktører kan oprette opslag. Vil du have et opslag oprettet, så kontakt en redaktør:"
    : "Kun redaktører kan oprette opslag. Vil du have et opslag oprettet, så kontakt en redaktør.";
  $("lmail").replaceChildren(...redListe.map((r) => {
    const a = el("a", "mail", "✉️ " + (r.navn || r.email));
    a.href = "mailto:" + encodeURIComponent(r.email).replace(/%40/g, "@");
    a.title = "Skriv til " + (r.navn || r.email);
    return a;
  }));
}

/* ===== PUSH & INSTALLATION ===== */
const erIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const erStandalone = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const erIosSafari = erIos && /safari/i.test(navigator.userAgent) && !/crios|fxios|edgios|opios|duckduckgo|gsa/i.test(navigator.userAgent);

if ("serviceWorker" in navigator) navigator.serviceWorker.register("firebase-messaging-sw.js").catch(() => {});

$("push").onclick = async () => {
  const s = $("pushstatus"), t = (ms, p, tekst) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error(tekst)), ms))]);
  if (erIos && !erStandalone) {
    $("iosinfo").hidden = false;
    s.textContent = erIosSafari
      ? "Du bruger Safari på iPhone/iPad. Læg først Strandhusene på hjemmeskærmen (Del → Føj til hjemmeskærm), og åbn appen fra hjemmeskærmen for at slå beskeder til."
      : "På iPhone og iPad skal du først åbne siden i Safari, vælge Del → Føj til hjemmeskærm og åbne appen fra hjemmeskærmen for at slå beskeder til.";
    $("iosinfo").scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }
  try {
    if (!("Notification" in window)) throw new Error("Denne enhed understøtter ikke beskeder (iPhone og iPad kræver iOS 16.4 eller nyere).");
    if (!harFirebase) throw new Error("Ingen internetforbindelse – prøv igen når du er online.");
    s.textContent = "Trin 1/4: spørger om tilladelse …";
    let tilladelse = Notification.permission;
    if (tilladelse !== "granted") {
      try { tilladelse = await Notification.requestPermission(); }
      catch (e) { tilladelse = Notification.permission; }
    }
    if (tilladelse !== "granted") {
      if (Notification.permission === "denied") {
        throw new Error("Notifikationer er blokeret i browserens indstillinger for dette websted. Åbn Chrome-indstillinger > Webstedsindstillinger > Notifikationer for at tillade det.");
      }
      throw new Error("Du har ikke givet tilladelse til beskeder.");
    }
    s.textContent = "Trin 2/4: starter baggrundstjeneste …";
    const reg = await t(10000, navigator.serviceWorker.register("firebase-messaging-sw.js").then(() => navigator.serviceWorker.ready), "Baggrundstjenesten startede ikke. Prøv at genindlæse siden og forsøg igen.");
    s.textContent = "Trin 3/4: henter besked-nøgle fra Firebase …";
    const token = await t(15000, firebase.messaging().getToken({ vapidKey: K.vapidKey, serviceWorkerRegistration: reg }), "Firebase svarede ikke.");
    s.textContent = "Trin 4/4: tilmelder til serveren …";
    const r = await t(15000, api({ handling: "tilmeld", token }), "Serveren svarede ikke.");
    if (!r.ok) throw new Error("Serveren afviste tilmeldingen (kode " + r.status + ").");
    try { localStorage.setItem("push", "1"); } catch (e) {}
    $("push").hidden = true;
    s.textContent = "Du får nu besked, når der er nyt opslag.";
  } catch (e) {
    s.textContent = "Fejl: " + (e.message || e.code || e);
  }
};

try {
  if (localStorage.getItem("push") && typeof Notification !== "undefined" && Notification.permission === "granted") {
    $("push").hidden = true;
  }
} catch (e) {}

let ip = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); ip = e; $("inst").hidden = false; });
addEventListener("appinstalled", () => { ip = null; $("inst").hidden = true; });
$("inst").onclick = async () => { if (ip) { ip.prompt(); await ip.userChoice; ip = null; $("inst").hidden = true; } };

/* ===== OPSTART: CACHE + REALTIDSLYTTERE ===== */
if (indlaesLokalCache()) {
  vis(); visKontakt(); visAktiviteter(); visFotos(); visRedMails();
} else {
  visRedMails();
}
opdaterNet();

if (harFirebase) {
  const db = firebase.firestore();
  try { db.enablePersistence({ synchronizeTabs: true }).catch(() => {}); } catch (e) {}

  db.collection("indstillinger").doc("redaktorer").onSnapshot(d => {
    const fraCache = !!(d.metadata && d.metadata.fromCache);
    if (fraCache && !d.exists && redListe.length) return;
    const data = d.exists ? d.data() : {};
    if (Array.isArray(data.liste)) redListe = data.liste;
    else if (Array.isArray(data.emails)) redListe = data.emails.map(e => ({ navn: e.split("@")[0], email: e }));
    else redListe = [];
    if (!fraCache) { harLive.redListe = true; gemLokalCache("redListe"); }
    visRedMails();
  }, () => {});

  db.collection("indstillinger").doc("kontakt").onSnapshot(d => {
    const fraCache = !!(d.metadata && d.metadata.fromCache);
    if (fraCache && !d.exists && kontakter.length) return;
    kontakter = d.exists && Array.isArray(d.data().kontakter) ? d.data().kontakter : [];
    if (!fraCache) { harLive.kontakter = true; gemLokalCache("kontakt"); }
    visKontakt();
  }, () => {});

  db.collection("indstillinger").doc("aktiviteter").onSnapshot(d => {
    const fraCache = !!(d.metadata && d.metadata.fromCache);
    if (fraCache && !d.exists && Object.keys(aktiviteter).length) return;
    aktiviteter = d.exists ? d.data() : {};
    if (!fraCache) { harLive.aktiviteter = true; gemLokalCache("aktiviteter"); }
    visAktiviteter();
  }, () => {});

  db.collection("albums").orderBy("oprettet", "desc").limit(100).onSnapshot(s => {
    const fraCache = !!(s.metadata && s.metadata.fromCache);
    if (fraCache && s.empty && albums.length) return;
    albums = s.docs.map(d => ({ id: d.id, ...d.data() }));
    if (!fraCache) { harLive.albums = true; gemLokalCache("albums"); }
    visFotos();
  }, () => {
    netFejl = true;
    opdaterNet();
    if (!albums.length) $("fliste").replaceChildren(el("p", "tom", "Albums kunne ikke hentes."));
  });

  db.collection("opslag").orderBy("oprettet", "desc").limit(200).onSnapshot(s => {
    const fraCache = !!(s.metadata && s.metadata.fromCache);
    if (fraCache && s.empty && opslag.length) return;
    opslag = s.docs.map(d => ({ id: d.id, ...d.data() }));
    if (foerste && !baseret && !fraCache) {
      baseret = true;
      const graense7 = Date.now() - 7 * 24 * 60 * 60 * 1000;
      opslag.forEach(o => {
        const oprettetTid = o.oprettet && o.oprettet.toMillis ? o.oprettet.toMillis() : 0;
        if (oprettetTid < graense7) sete[o.id] = ver(o);
      });
      gemSete();
    }
    if (!fraCache) {
      liveHentet = true;
      netFejl = false;
      harLive.opslag = true;
      gemLokalCache("opslag");
      $("opd").innerHTML = '<span class="dot"></span>Live';
    } else if (!liveHentet) {
      $("opd").innerHTML = '<span class="dot off"></span>Offline';
    }
    opdaterNet();
    vis();
  }, () => {
    netFejl = true;
    $("opd").innerHTML = '<span class="dot off"></span>Ingen forbindelse';
    opdaterNet();
    if (!opslag.length) $("liste").replaceChildren(el("p", "tom", "Opslagene kunne ikke hentes. Tjek internetforbindelsen."));
  });
} else {
  $("opd").innerHTML = '<span class="dot off"></span>Offline';
  if (!opslag.length) $("liste").replaceChildren(el("p", "tom", "Ingen internetforbindelse og ingen gemte opslag endnu."));
}

setTimeout(rolle, 100);
