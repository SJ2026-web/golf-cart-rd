// Area riservata TAAAC: preventivi, clienti e manutenzioni.
// La chiave qui sotto è pubblica per natura: i dati sono protetti dalle regole del database,
// che rispondono solo a chi è nella tabella "staff" ed è collegato.
(() => {
const db = window.supabase.createClient("https://ugvkztcnbubufhdigkaa.supabase.co", "sb_publishable_BF51_oMJupyytqfaXzCktw_aoz6NgKp",
  { auth: { storageKey: "taaac-gestione", detectSessionInUrl: false } });

const $ = i => document.getElementById(i);
const E = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const p2 = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
const G = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const piu = (s, a) => { const [y, m, g] = s.split("-").map(Number); return iso(new Date(y + a, m - 1, g)); };
const MESI = "gen feb mar apr mag giu lug ago set ott nov dic".split(" ");
const dt = s => { if (!s) return ""; const [y, m, g] = s.slice(0, 10).split("-"); return +g + " " + MESI[m - 1] + " " + y; };
const usd = n => "$" + Number(n || 0).toLocaleString("en-US");
const giorni = s => { const a = s.split("-").map(Number), n = new Date(); return Math.round((new Date(a[0], a[1] - 1, a[2]) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5); };
const quando = s => { const n = giorni(s); return n < -1 ? -n + " giorni fa" : n === -1 ? "ieri" : n === 0 ? "oggi" : n === 1 ? "domani" : "tra " + n + " giorni"; };
// Nome, prezzo annuale, prezzo triennale: gli stessi di src/careData.js
const P = { basic: ["TAAAC Basic", 99, 250], care: ["TAAAC Care", 149, 370], plus: ["TAAAC Care Plus", 249, 620] };
const copia = x => JSON.parse(JSON.stringify(x));

const S = { chi: "", tab: "nuovo", q: "", open: null, nuovo: false, L: [], occupato: false };
let undo = null, tm;

/* ---------- accesso ---------- */
const entra = (modo = "login", err = "", email = "") => {
  $("app").hidden = true; $("entra").hidden = false; $("msg").hidden = true;
  $("entra").innerHTML = "<h1>Gestione clienti</h1>" + (modo === "login"
    ? `<p class="sub">Area riservata TAAAC Solutions</p><form id="fl"><label>Email<input id="em" type="email" autocomplete="username" required value="${E(email)}"></label>
       <label>Password<input id="pw" type="password" autocomplete="current-password" required></label>
       <p class="err" role="alert">${E(err)}</p><button class="pri">Entra</button><button type="button" class="lnk" id="vai">Primo accesso o password dimenticata</button></form>`
    : `<p class="sub">Inserisci il codice che hai ricevuto e scegli la tua password.</p><form id="fa"><label>Email<input id="em" type="email" autocomplete="username" required value="${E(email)}"></label>
       <label>Codice di attivazione<input id="co" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>
       <label>Nuova password, almeno 10 caratteri<input id="pw" type="password" autocomplete="new-password" minlength="10" maxlength="72" required></label>
       <label>Ripeti la password<input id="p2" type="password" autocomplete="new-password" required></label>
       <p class="err" role="alert">${E(err)}</p><button class="pri">Salva ed entra</button><button type="button" class="lnk" id="vai">Torna all'accesso</button></form>`);
  $("vai").onclick = () => entra(modo === "login" ? "attiva" : "login", "", $("em").value);
  const f = $("fl") || $("fa"), errore = t => { f.querySelector(".err").textContent = t; f.querySelector(".pri").disabled = false; };
  f.onsubmit = async ev => {
    ev.preventDefault();
    const em = $("em").value.trim().toLowerCase(), pw = $("pw").value;
    if (modo === "attiva" && pw !== $("p2").value) return errore("Le due password non sono uguali.");
    f.querySelector(".pri").disabled = true; f.querySelector(".err").textContent = "";
    try {
      if (modo === "attiva") {
        const { data, error } = await db.functions.invoke("attiva", { body: { email: em, codice: $("co").value, password: pw } });
        if (error || !data?.ok) {
          let k = ""; try { k = (await error.context.json()).errore; } catch (e) { /* risposta senza dettagli */ }
          return errore(k === "codice" ? "Email o codice non validi, oppure codice scaduto o già usato." : k === "password" ? "La password deve avere almeno 10 caratteri." : "Attivazione non riuscita. Riprova tra poco.");
        }
      }
      const { error } = await db.auth.signInWithPassword({ email: em, password: pw });
      if (error) return errore(error.status === 400 ? "Email o password non corretti." : "Accesso non riuscito. Controlla la connessione e riprova.");
      await avvia();
    } catch (e) { errore("Connessione non riuscita. Riprova."); }
  };
};
const avvia = async () => {
  const { data: { session } } = await db.auth.getSession();
  if (!session) return entra();
  const { data: nome, error } = await db.rpc("chi_sono");
  if (error && !/JWT|401/.test(error.message + error.code)) return entra("login", "Connessione al database non riuscita. Riprova.");
  if (!nome) { await db.auth.signOut(); return entra("login", "Questo account non è autorizzato."); }
  S.chi = nome; $("chi").textContent = nome; $("entra").hidden = true; $("entra").innerHTML = ""; $("app").hidden = false;
  await carica();
};

/* ---------- dati ---------- */
const carica = async () => {
  const { data, error } = await db.from("clienti").select("*,abbonamenti(*,appuntamenti(*)),storia(quando,autore,testo,id)").order("creato");
  if (error) { avviso("Dati non aggiornati: controlla la connessione."); return false; }
  S.L = data.map(x => ({ ...x, totale: Number(x.totale),
    abbonamenti: x.abbonamenti.map(a => ({ ...a, appuntamenti: a.appuntamenti.map(v => ({ ...v, data: v.data || "", ora: (v.ora || "").slice(0, 5) })).sort((m, n) => m.numero - n.numero) })),
    storia: x.storia.sort((m, n) => m.id - n.id) }));
  disegna(); return true;
};
const avviso = (t, con) => { const m = $("msg"); m.firstChild.textContent = t; $("annulla").hidden = !con; m.hidden = false; clearTimeout(tm); tm = setTimeout(() => { m.hidden = true; }, 9000); };
const manda = async (x, evento) => {
  const { storia, ...p } = x;
  const { data, error } = await db.rpc("salva_cliente", { p, p_evento: evento });
  if (!error) return data;
  if (error.code === "PT409") { await carica(); avviso("Questa scheda è appena stata cambiata da un'altra persona. L'ho ricaricata: ripeti la modifica."); }
  else if (error.code === "42501" || /JWT/.test(error.message)) entra("login", "Sessione scaduta. Entra di nuovo.");
  else avviso("Non salvato. Controlla la connessione e riprova.");
  return null;
};
// Applica la modifica su una copia, la salva e solo dopo aggiorna la pagina.
const salva = async (x, testo, evento, fn) => {
  if (S.occupato) return; S.occupato = true; document.body.classList.add("lavora");
  try {
    const prima = copia(x), y = copia(x); fn(y);
    const id = await manda(y, evento);
    if (!id) return;
    S.open = null; S.nuovo = false;
    if (await carica()) { undo = { id, prima: x.id ? prima : null, evento }; avviso(testo, true); }
  } finally { S.occupato = false; document.body.classList.remove("lavora"); }
};
// Sposta nel cestino (via = true) o ripristina: la scheda non si perde.
const cestina = async (id, via) => {
  const { error } = await db.rpc("cestina_cliente", { p_id: id, p_via: via });
  if (!error) return true;
  if (error.code === "42501" || /JWT/.test(error.message)) entra("login", "Sessione scaduta. Entra di nuovo."); else avviso("Non salvato. Controlla la connessione e riprova.");
  return false;
};
const annulla = async () => {
  if (!undo || S.occupato) return; const u = undo; undo = null; $("msg").hidden = true; S.occupato = true;
  try {
    const ora = S.L.find(c => c.id === u.id);
    if (u.cestino !== undefined || !u.prima) { if (!await cestina(u.id, u.cestino === undefined || !u.cestino)) return; }
    else if (ora) { u.prima.versione = ora.versione; if (!await manda(u.prima, "Annullato: " + u.evento)) return; }
    if (await carica()) avviso("Modifica annullata");
  } finally { S.occupato = false; }
};

/* ---------- pagina ---------- */
const attivo = x => x.abbonamenti.find(a => a.attivo);
const fine = a => piu(a.pagato_il, a.anni);
const B = (a, id, t, k = "") => `<button class="${k}" data-a="${a}" data-id="${E(id)}">${t}</button>`;
const chiudi = id => B("chiudi", id, "Annulla");
const area = (id, l, v) => `<label>${l}<textarea id="${id}" rows="2" maxlength="2000">${E(v)}</textarea></label>`;
const abForm = (x, az, t) => `<div class="g2"><label>Abbonamento<select id="pl">${Object.entries(P).map(([k, p]) => `<option value="${k}" ${attivo(x)?.piano === k ? "selected" : ""}>${p[0]}</option>`).join("")}</select></label><label>Durata<select id="an"><option value="1">1 anno, 2 visite</option><option value="3">3 anni, 6 visite</option></select></label><label>Pagato il<input id="pag" type="date" value="${G(0)}"></label></div><div class="sub" id="costo"></div><div class="btn">${B(az, x.id, t, "ok")}${chiudi(x.id)}</div>`;
const CAMPI = [["nome", "Nome e cognome", 160], ["tel", "WhatsApp", 60], ["email", "Email", 200], ["paese", "Paese", 80], ["golf_cart", "Golf cart", 400], ["totale", "Prezzo in USD", 12]];
const campi = x => `<div class="g2">${CAMPI.map(([k, l, n]) => `<label>${l}<input id="f_${k}" maxlength="${n}" autocomplete="off" value="${E(x[k])}" ${k === "totale" ? 'inputmode="numeric"' : ""}></label>`).join("")}</div>`;
const leggi = () => { const o = {}; for (const [k] of CAMPI) o[k] = $("f_" + k).value.trim(); o.totale = Number(o.totale.replace(/[^\d.]/g, "")) || 0; return o; };
const MODULI = {
  compra: x => `<label>Data di acquisto<input id="acq" type="date" value="${G(0)}"></label><div class="btn">${B("compraOk", x.id, "Conferma acquisto", "ok")}${chiudi(x.id)}</div>`,
  rifiuta: x => area("mot", "Motivo, se lo ha detto", x.motivo) + `<div class="btn">${B("rifiutaOk", x.id, "Salva, ricontatta tra 3 settimane", "pri")}${chiudi(x.id)}</div>`,
  no: x => area("mot", "Perché non vuole la manutenzione?", x.manutenzione_nota) + `<div class="btn">${B("noOk", x.id, "Salva", "pri")}${chiudi(x.id)}</div>`,
  si: x => abForm(x, "siOk", "Attiva abbonamento"), rsi: x => abForm(x, "rsiOk", "Rinnova abbonamento"),
  rno: x => area("mot", "Perché non rinnova?", x.rinnovo_nota) + `<div class="btn">${B("rnoOk", x.id, "Salva", "pri")}${chiudi(x.id)}</div>`,
  mod: x => campi(x) + `<div class="btn">${B("modOk", x.id, "Salva dati", "pri")}${chiudi(x.id)}</div>`,
  sempre: x => `<p class="stato n" style="margin:0">Eliminare ${E(x.nome)} con tutta la sua storia? Non si può annullare.</p><div class="btn">${B("sempreOk", x.id, "Elimina per sempre", "no")}${chiudi(x.id)}</div>`,
};
const aperto = x => S.open?.id === x.id;
// Configurazione scelta sul sito. Del link si usa solo il codice, aperto sempre sul nostro sito.
const config = x => {
  const c = x.configurazione, k = (x.link || "").match(/[?&]c=([\w-]+)$/);
  if (!c && !k) return "";
  return `<details><summary>Configurazione</summary>${c?.righe ? `<ul>${c.righe.map(r => `<li>${E(r.v)}${r.p ? ": " + usd(r.p) : ""}</li>`).join("")}${c.care ? `<li>Richiesta manutenzione: ${E(c.care)}</li>` : ""}${c.lingua ? `<li>Lingua del cliente: ${E(c.lingua.toUpperCase())}</li>` : ""}</ul>` : ""}${k ? `<div class="sub"><a href="/configurator?c=${E(k[1])}" target="_blank" rel="noopener noreferrer">Apri il golf cart sul sito</a></div>` : ""}</details>`;
};
const scheda = (x, corpo, k = "") => {
  const n = x.tel.replace(/\D/g, "");
  return `<article class="${k}"><div class="r1"><h3>${E(x.nome)}</h3><span class="pr">${x.configurazione?.su_richiesta ? "Su richiesta" : x.totale ? usd(x.totale) : ""}</span></div><div class="sub">${E(x.golf_cart)}</div>
  <div class="sub">${x.tel ? (n.length > 6 ? `<a href="https://wa.me/${n}" target="_blank" rel="noopener noreferrer">WhatsApp ${E(x.tel)}</a>` : E(x.tel)) + "<br>" : ""}${x.email ? `<a href="mailto:${E(encodeURI(x.email))}">${E(x.email)}</a>` : ""}${x.paese ? (x.email ? ", " : "") + E(x.paese) : ""}</div>
  ${x.note_cliente ? `<div class="sub">Nota del cliente: ${E(x.note_cliente)}</div>` : ""}${config(x)}${corpo}${aperto(x) ? `<div class="box">${MODULI[S.open.f](x)}</div>` : ""}
  <details><summary>Storia e dati</summary><ul>${x.preventivo ? `<li>Preventivo ${E(x.preventivo)} del ${dt(x.pdf_il)}</li>` : ""}${x.storia.map(s => `<li>${dt(iso(new Date(s.quando)))}, ${E(s.autore)}: ${E(s.testo)}</li>`).join("")}</ul>${x.eliminato_il ? "" : B("mod", x.id, "Modifica dati", "lnk") + " " + B("canc", x.id, "Sposta nel cestino", "lnk")}</details></article>`;
};
const prev = x => {
  if (x.esito === "stop") return scheda(x, `<p class="stato n">Non ricontattare</p>${aperto(x) ? "" : `<div class="btn">${B("riapri", x.id, "Rimetti in lista")}</div>`}`);
  const st = x.esito === "pensa" ? "Ci deve pensare" : x.esito === "rifiuta" ? "Offerta rifiutata" : "Nuovo preventivo", d = x.ricontatta_il, og = d && giorni(d) <= 0;
  return scheda(x, `<p class="stato">${st}${d ? "<br>" + (og ? "Da ricontattare oggi" + (giorni(d) < 0 ? ", previsto il " + dt(d) : "") : "Da ricontattare il " + dt(d) + " (" + quando(d) + ")") : ""}${x.motivo ? `<br><span class="sub">${E(x.motivo)}</span>` : ""}</p>${aperto(x) ? "" : `<div class="btn">${B("compra", x.id, "Acquisto effettuato", "ok")}${B("pensa", x.id, "Ci deve pensare")}${B("rifiuta", x.id, "Offerta rifiutata")}${B("stop", x.id, "Non ricontattare", "no")}</div>`}`, og ? "oggi" : "");
};
const cli = x => scheda(x, `<p class="stato">Comprato il ${dt(x.acquistato_il)}</p>${x.manutenzione === "no" ? `<p class="stato n">Senza manutenzione<br><span class="sub">${E(x.manutenzione_nota || "Nessun motivo scritto")}</span></p>` : ""}${aperto(x) ? "" : `<div style="font-weight:600;margin-bottom:6px">Abbinare la manutenzione?</div><div class="btn">${B("si", x.id, "Sì", "ok")}${B("no", x.id, x.manutenzione === "no" ? "No, cambia nota" : "No")}</div>`}`);
const scade = x => x.rinnovo !== "no" && giorni(fine(attivo(x))) <= 30;
const man = x => {
  const a = attivo(x), f = fine(a), old = x.abbonamenti.filter(o => !o.attivo).sort((m, n) => m.pagato_il < n.pagato_il ? 1 : -1), n = giorni(f);
  return scheda(x, `<p class="stato y">${P[a.piano][0]}, ${a.anni === 1 ? "1 anno" : "3 anni"}<br><span class="sub">Pagato il ${dt(a.pagato_il)}, ${n < 0 ? "scaduto" : "scade"} il ${dt(f)} (${quando(f)})</span></p>${a.appuntamenti.map((v, i) => `<div class="app ${v.fatta ? "fatto" : ""}"><p><span>Manutenzione ${v.numero} di ${a.appuntamenti.length}${v.fatta ? ": fatta" : v.data ? "" : ": da fissare"}</span>${v.data ? `<button data-a="fatto" data-id="${x.id}" data-i="${i}">${v.fatta ? "Riapri" : "Segna fatta"}</button>` : ""}</p><input type="date" aria-label="Data manutenzione ${v.numero}" data-v="data" data-id="${x.id}" data-i="${i}" value="${v.data}"><input type="time" aria-label="Ora manutenzione ${v.numero}" data-v="ora" data-id="${x.id}" data-i="${i}" value="${v.ora}"></div>`).join("")}
  ${x.rinnovo === "no" ? `<p class="stato n">Non rinnova<br><span class="sub">${E(x.rinnovo_nota || "Nessun motivo scritto")}</span></p>` : ""}${aperto(x) ? "" : `<div style="font-weight:600;margin:12px 0 6px">${scade(x) ? "In scadenza: proporre il rinnovo" : "Rinnovo abbonamento"}</div><div class="btn">${B("rsi", x.id, "Sì, rinnova", "ok")}${B("rno", x.id, "No")}</div>`}${old.length ? `<details><summary>Abbonamenti precedenti (${old.length})</summary><ul>${old.map(o => `<li>${P[o.piano][0]}, dal ${dt(o.pagato_il)}: ${o.appuntamenti.filter(v => v.fatta).length} manutenzioni fatte su ${o.appuntamenti.length}</li>`).join("")}</ul></details>` : ""}`, scade(x) ? "oggi" : "");
};
const FASI = { nuovo: "Nuovi", ricontattare: "Da ricontattare", cliente: "Clienti", manutenzione: "Manutenzioni" };
const cest = x => scheda(x, `<p class="stato n">Nel cestino dal ${dt(iso(new Date(x.eliminato_il)))}<br><span class="sub">Era in ${FASI[x.fase]}</span></p>${aperto(x) ? "" : `<div class="btn">${B("ripristina", x.id, "Ripristina", "ok")}${B("sempre", x.id, "Elimina per sempre", "no")}</div>`}`);
const gruppo = (t, l, f) => l.length ? `<h2>${t} <span>${l.length}</span></h2>${l.map(f).join("")}` : "";
const costo = () => { const e = $("costo"); if (e) { const p = P[$("pl").value]; e.textContent = "Prezzo del sito: " + usd($("an").value === "3" ? p[2] : p[1]); } };
const disegna = () => {
  const q = S.q.toLowerCase(), T = k => S.L.filter(x => k === "cestino" ? x.eliminato_il : x.fase === k && !x.eliminato_il), ord = (a, b) => (a.ricontatta_il || "") < (b.ricontatta_il || "") ? -1 : 1;
  const V = T(S.tab).filter(x => [x.nome, x.tel, x.golf_cart, x.email, x.preventivo].join(" ").toLowerCase().includes(q)), og = x => !x.ricontatta_il || giorni(x.ricontatta_il) <= 0;
  $("nav").innerHTML = Object.entries(FASI).map(([k, l]) => { const L = T(k).filter(x => x.esito !== "stop" || k !== "ricontattare"), o = k === "ricontattare" ? L.filter(og).length : 0; return `<button role="tab" aria-selected="${S.tab === k}" data-t="${k}"><b>${L.length}</b>${l}${o ? `<i>${o} oggi</i>` : ""}</button>`; }).join("");
  $("form").innerHTML = S.nuovo ? `<article><h3>Nuovo cliente</h3><div class="box">${campi({})}<div class="btn">${B("nuovoOk", 0, "Aggiungi ai nuovi", "pri")}${chiudi(0)}</div></div></article>` : "";
  let H = "";
  if (S.tab === "nuovo") H = gruppo("Nuove richieste", V.sort(ord), prev);
  if (S.tab === "ricontattare") { const a = V.filter(x => x.esito !== "stop").sort(ord); H = gruppo("Da ricontattare oggi", a.filter(og), prev) + gruppo("Prossimi, in ordine di data", a.filter(x => !og(x)), prev) + gruppo("Non ricontattare", V.filter(x => x.esito === "stop"), prev); }
  if (S.tab === "cliente") H = gruppo("Da abbinare", V.filter(x => x.manutenzione !== "no"), cli) + gruppo("Senza manutenzione", V.filter(x => x.manutenzione === "no"), cli);
  if (S.tab === "manutenzione") { const W = V.filter(attivo); H = gruppo("In scadenza", W.filter(scade), man) + gruppo("Attivi", W.filter(x => !scade(x) && x.rinnovo !== "no"), man) + gruppo("Non rinnovano", W.filter(x => x.rinnovo === "no"), man); }
  if (S.tab === "cestino") H = gruppo("Cestino", V.sort((a, b) => a.eliminato_il < b.eliminato_il ? 1 : -1), cest);
  const nc = T("cestino").length, piede = S.tab === "cestino" ? `<button class="lnk" data-t="nuovo">Torna ai Nuovi</button>` : nc ? `<button class="lnk" data-t="cestino">Cestino (${nc})</button>` : "";
  $("lista").innerHTML = (H || `<p class="vuoto">${q ? "Nessun risultato in questa scheda." : S.tab === "cestino" ? "Il cestino è vuoto." : "Nessun cliente qui."}</p>`) + piede; costo();
};
const nuovoAb = () => { const anni = +$("an").value; return { piano: $("pl").value, anni, pagato_il: $("pag").value || G(0), attivo: true, appuntamenti: Array.from({ length: anni * 2 }, (_, i) => ({ numero: i + 1, data: "", ora: "", fatta: false })) }; };
const con = (t, m) => t + (m ? ": " + m : "");
const v = i => $(i)?.value.trim() || "";
const sposta = async (x, via) => {
  if (S.occupato) return; S.occupato = true;
  try {
    if (!await cestina(x.id, via)) return;
    S.open = null;
    if (await carica()) { undo = { id: x.id, cestino: via }; avviso(via ? x.nome + " è nel cestino" : x.nome + " torna in " + FASI[x.fase], true); }
  } finally { S.occupato = false; }
};
const AZIONI = {
  compraOk: x => { const d = v("acq") || G(0); salva(x, x.nome + " passa ai Clienti", "Acquisto effettuato il " + dt(d), y => { y.fase = "cliente"; y.esito = ""; y.acquistato_il = d; }); },
  pensa: x => salva(x, "Spostato in Da ricontattare, " + dt(G(7)), "Ci deve pensare", y => { y.fase = "ricontattare"; y.esito = "pensa"; y.ricontatta_il = G(7); }),
  rifiutaOk: x => { const m = v("mot"); salva(x, "Spostato in Da ricontattare, " + dt(G(21)), con("Offerta rifiutata", m), y => { y.fase = "ricontattare"; y.esito = "rifiuta"; y.ricontatta_il = G(21); y.motivo = m; }); },
  stop: x => salva(x, x.nome + " non verrà ricontattato", "Non ricontattare", y => { y.fase = "ricontattare"; y.esito = "stop"; }),
  riapri: x => salva(x, x.nome + " torna in lista", "Rimesso in lista", y => { y.esito = "pensa"; y.ricontatta_il = G(0); }),
  noOk: x => { const m = v("mot"); salva(x, "Nota salvata", con("Manutenzione rifiutata", m), y => { y.manutenzione = "no"; y.manutenzione_nota = m; }); },
  siOk: x => { const a = nuovoAb(); salva(x, x.nome + " passa alle Manutenzioni", "Abbonamento " + P[a.piano][0] + " pagato il " + dt(a.pagato_il), y => { y.fase = "manutenzione"; y.manutenzione = "si"; y.rinnovo = ""; y.abbonamenti.forEach(o => { o.attivo = false; }); y.abbonamenti.push(a); }); },
  rsiOk: x => { const a = nuovoAb(); salva(x, "Rinnovato: " + a.appuntamenti.length + " nuovi appuntamenti", "Rinnovo " + P[a.piano][0] + " pagato il " + dt(a.pagato_il), y => { y.rinnovo = ""; y.rinnovo_nota = ""; y.abbonamenti.forEach(o => { o.attivo = false; }); y.abbonamenti.push(a); }); },
  rnoOk: x => { const m = v("mot"); salva(x, "Nota salvata", con("Rinnovo rifiutato", m), y => { y.rinnovo = "no"; y.rinnovo_nota = m; }); },
  fatto: (x, t) => { const w = attivo(x).appuntamenti[t.dataset.i]; salva(x, w.fatta ? "Manutenzione riaperta" : "Manutenzione segnata come fatta", "Manutenzione " + w.numero + (w.fatta ? " riaperta" : " fatta"), y => { const z = attivo(y).appuntamenti[t.dataset.i]; z.fatta = !z.fatta; }); },
  modOk: x => { const d = leggi(); if (!d.nome) return $("f_nome").focus(); salva(x, "Dati salvati", "Dati modificati", y => Object.assign(y, d)); },
  nuovoOk: () => { const d = leggi(); if (!d.nome) return $("f_nome").focus(); S.tab = "nuovo"; salva({ abbonamenti: [], fase: "nuovo" }, "Cliente aggiunto", "Aggiunto a mano", y => Object.assign(y, d, { ricontatta_il: G(7) })); },
  canc: x => sposta(x, true), ripristina: x => sposta(x, false),
  sempreOk: async x => { const { error } = await db.rpc("elimina_cliente", { p_id: x.id }); if (error) return avviso("Non eliminato. Riprova."); S.open = null; undo = null; await carica(); avviso("Cliente eliminato per sempre"); },
};
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t || $("app").hidden) return;
  if (t.dataset.t) { S.tab = t.dataset.t; S.open = null; S.nuovo = false; scrollTo(0, 0); return disegna(); }
  if (t.id === "nuovo") { S.nuovo = !S.nuovo; S.open = null; disegna(); return $("f_nome")?.focus(); }
  if (t.id === "annulla") return annulla();
  if (t.id === "esci") return db.auth.signOut({ scope: "local" }).then(() => { S.L = []; $("lista").innerHTML = ""; entra(); });
  const a = t.dataset.a; if (!a) return;
  if (a === "chiudi") { S.open = null; S.nuovo = false; return disegna(); }
  const x = S.L.find(c => c.id === t.dataset.id);
  if (MODULI[a] && x) { S.open = { id: x.id, f: a }; return disegna(); }
  if (AZIONI[a] && (x || a === "nuovoOk")) AZIONI[a](x, t);
});
$("cerca").addEventListener("input", e => { S.q = e.target.value; disegna(); });
document.addEventListener("change", e => { if (e.target.id === "pl" || e.target.id === "an") costo(); });
// Gli appuntamenti si salvano quando si esce dal campo, non a ogni scatto della rotella dell'iPhone.
document.addEventListener("focusout", e => {
  const t = e.target, k = t.dataset?.v; if (!k) return;
  const x = S.L.find(c => c.id === t.dataset.id), w = x && attivo(x)?.appuntamenti[t.dataset.i], val = t.value;
  if (!w || w[k] === val) return;
  setTimeout(() => salva(x, "Appuntamento salvato", "Manutenzione " + w.numero + (k === "data" ? (val ? " fissata il " + dt(val) : ", data tolta") : (val ? " alle " + val : ", ora tolta")), y => { attivo(y).appuntamenti[t.dataset.i][k] = val; }), 250);
});
// Quando si torna sulla pagina, mostra anche ciò che ha fatto l'altra persona.
document.addEventListener("visibilitychange", () => { if (!document.hidden && !$("app").hidden && !S.open && !S.nuovo && !S.occupato) carica(); });
avvia().catch(() => entra("login", "Connessione non riuscita. Riprova."));
})();
