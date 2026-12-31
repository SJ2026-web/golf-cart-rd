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

const S = { chi: "", tab: "nuovo", q: "", open: null, nuovo: false, L: [], occupato: false, A: null, mese: null, giorno: "" };
const O = window.Orari;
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
  disegna(); caricaAgenda(); return true;
};
/* ---------- agenda unica con Frio Frio ---------- */
const ERR_AG = { slot_taken: "Quell'orario è appena stato preso. Scegline un altro.", slot_blocked: "Quel giorno è bloccato su Frio Frio.", already_booked: "Per questa visita c'è già un appuntamento.", invalid_state: "Questo appuntamento è già cambiato. Ho ricaricato l'agenda.", not_found: "Appuntamento non trovato. Ho ricaricato l'agenda.", validation: "Controlla zona e indirizzo.", non_disponibile: "Non ci sono visite da fissare in questo abbonamento.", cliente: "Cliente non trovato." };
const ag = async (azione, p = {}) => {
  const { data, error } = await db.functions.invoke("agenda", { body: { azione, ...p } });
  if (!error && data?.ok) return data;
  let k = ""; try { k = (await error.context.json()).codice; } catch (e) { /* risposta senza dettagli */ }
  if (k === "accesso") { entra("login", "Sessione scaduta. Entra di nuovo."); throw ""; }
  throw ERR_AG[k] || "Agenda non raggiungibile. Riprova tra poco.";
};
const caricaAgenda = async () => {
  try { S.A = await ag("lista"); } catch (e) { S.A = { errore: e || "Accesso scaduto." }; }
  if (!S.open && !S.nuovo) disegna();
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
const abForm = (x, az, t) => `<div class="g2"><label>Abbonamento<select id="pl">${Object.entries(P).map(([k, p]) => `<option value="${k}" ${attivo(x)?.piano === k ? "selected" : ""}>${p[0]}</option>`).join("")}</select></label><label>Durata<select id="an"><option value="1">1 anno, 2 visite</option><option value="3">3 anni, 6 visite</option></select></label><label>Golf cart da seguire<select id="gc">${[1, 2, 3, 4].map(n => `<option ${attivo(x)?.golf_carts === n ? "selected" : ""}>${n}</option>`).join("")}</select></label><label>Pagato il<input id="pag" type="date" value="${G(0)}"></label></div><div class="sub" id="costo"></div><div class="btn">${B(az, x.id, t, "ok")}${chiudi(x.id)}</div>`;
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
const cli = x => scheda(x, `<p class="stato">Comprato il ${dt(x.acquistato_il)}</p>${consegna(x)}${x.manutenzione === "no" ? `<p class="stato n">Senza manutenzione<br><span class="sub">${E(x.manutenzione_nota || "Nessun motivo scritto")}</span></p>` : ""}${aperto(x) ? "" : `<div style="font-weight:600;margin-bottom:6px">Abbinare la manutenzione?</div><div class="btn">${B("si", x.id, "Sì", "ok")}${B("no", x.id, x.manutenzione === "no" ? "No, cambia nota" : "No")}</div>`}`);
const scade = x => x.rinnovo !== "no" && giorni(fine(attivo(x))) <= 30;
const man = x => {
  const a = attivo(x), f = fine(a), old = x.abbonamenti.filter(o => !o.attivo).sort((m, n) => m.pagato_il < n.pagato_il ? 1 : -1), n = giorni(f);
  return scheda(x, `<p class="stato y">${P[a.piano][0]}, ${a.anni === 1 ? "1 anno" : "3 anni"}${a.golf_carts > 1 ? `, ${a.golf_carts} golf cart` : ""}<br><span class="sub">Pagato il ${dt(a.pagato_il)}, ${n < 0 ? "scaduto" : "scade"} il ${dt(f)} (${quando(f)})</span></p>${consegna(x)}${visite(x, a)}<p style="margin:10px 0"><button data-a="linkwa" data-id="${x.id}">Manda il link per prenotare</button></p>
  ${x.rinnovo === "no" ? `<p class="stato n">Non rinnova<br><span class="sub">${E(x.rinnovo_nota || "Nessun motivo scritto")}</span></p>` : ""}${aperto(x) ? "" : `<div style="font-weight:600;margin:12px 0 6px">${scade(x) ? "In scadenza: proporre il rinnovo" : "Rinnovo abbonamento"}</div><div class="btn">${B("rsi", x.id, "Sì, rinnova", "ok")}${B("rno", x.id, "No")}</div>`}${old.length ? `<details><summary>Abbonamenti precedenti (${old.length})</summary><ul>${old.map(o => `<li>${P[o.piano][0]}, dal ${dt(o.pagato_il)}: ${o.appuntamenti.filter(v => v.fatta).length} manutenzioni fatte su ${o.appuntamenti.length}</li>`).join("")}</ul></details>` : ""}`, scade(x) ? "oggi" : "");
};
const sub = a => `${a.pagato_il}|${a.piano}|${a.anni}`;
const GOLF = () => S.A?.golf || [], aperta = g => g.status === "pending" || g.status === "booked";
const ore = g => g.kind === "delivery" ? "tutto il giorno" : O.ora(g.slots.map(v => v.i));
const ggLungo = d => new Date(d + "T12:00:00Z").toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const consegna = x => {
  const g = GOLF().filter(v => v.ref === x.id && v.kind === "delivery" && (aperta(v) || v.status === "done")).pop();
  if (g) return `<p class="sub">Montaggio e consegna: ${dt(g.slots[0].d)}${g.status === "done" ? ", fatto" : ""} ${g.status === "done" ? "" : `<button class="lnk" data-a="vai" data-id="${x.id}" data-d="${g.slots[0].d}">Vedi in agenda</button>`}</p>`;
  return S.A && !S.A.errore ? `<p style="margin:0 0 8px"><button data-a="consegna" data-id="${x.id}">Fissa montaggio e consegna</button></p>` : "";
};
const visite = (x, a) => {
  let primo = true;
  return a.appuntamenti.map((v, i) => {
    const g = GOLF().find(z => z.ref === x.id && z.kind === "maint" && z.sub === sub(a) && z.visit === v.numero && aperta(z));
    const st = v.fatta ? "fatta" + (v.data ? " il " + dt(v.data) : "") : g ? `${dt(g.slots[0].d)}, ${ore(g)}${g.status === "pending" ? ", da confermare" : ""}` : "da fissare";
    let b = v.fatta ? `<button data-a="fatto" data-id="${x.id}" data-i="${i}">Riapri</button>` : g ? `<button data-a="vai" data-id="${x.id}" data-d="${g.slots[0].d}">Vedi in agenda</button>` : "";
    if (!v.fatta && !g) { b = `${primo && S.A && !S.A.errore ? `<button class="ok" data-a="fissa" data-id="${x.id}">Fissa</button>` : ""}<button data-a="fatto" data-id="${x.id}" data-i="${i}">Segna fatta</button>`; primo = false; }
    return `<div class="vis ${v.fatta ? "fatto" : ""}"><span>Manutenzione ${v.numero} di ${a.appuntamenti.length}<br><span class="sub">${st}</span></span><span class="vb">${b}</span></div>`;
  }).join("") + (S.A?.errore ? `<p class="sub">${E(S.A.errore)}</p>` : "");
};
const FASI = { nuovo: "Nuovi", ricontattare: "Da ricontattare", cliente: "Clienti", manutenzione: "Manutenzioni" };
const cest = x => scheda(x, `<p class="stato n">Nel cestino dal ${dt(iso(new Date(x.eliminato_il)))}<br><span class="sub">Era in ${FASI[x.fase]}</span></p>${aperto(x) ? "" : `<div class="btn">${B("ripristina", x.id, "Ripristina", "ok")}${B("sempre", x.id, "Elimina per sempre", "no")}</div>`}`);
/* ---------- pagina Agenda ---------- */
const SVC = { mant: "Manutenzione climatizzatori", repAC: "Riparazione climatizzatori", refri: "Refrigerazione commerciale", camara: "Cella frigorifera", domo: "Domotica, elettricità, telecamere" };
const cosa = g => g.kind === "delivery" ? "Montaggio e consegna" : g.kind === "maint" ? `Manutenzione golf cart${g.units > 1 ? ", " + g.units + " golf cart" : ""}` : (SVC[g.service] || "Climatizzatori") + (g.service === "domo" ? "" : ", " + g.units + (g.units > 1 ? " apparecchi" : " apparecchio"));
const oggiDR = () => S.A.range.today;
const contatti = g => { const n = (g.phone || "").replace(/\D/g, ""); return `<div class="sub">${E(g.address)}, ${E(g.place)}</div><div class="sub">${n.length > 6 ? `<a href="https://wa.me/${n}" target="_blank" rel="noopener noreferrer">WhatsApp ${E(g.phone)}</a>` : E(g.phone)}</div>${g.notes ? `<div class="sub">Nota: ${E(g.notes)}</div>` : ""}`; };
const BG = (a, g, t, k = "") => `<button class="${k}" data-g="${a}" data-id="${E(g.id)}">${t}</button>`;
const lavoro = (g, giorno) => {
  const clima = !g.kind, passato = g.slots[0].d <= oggiDR(), b = clima ? "" : g.status === "pending" ? BG("conferma", g, "Conferma", "ok") + BG("sposta", g, "Sposta") + BG("rifiuta", g, "Rifiuta", "no") : g.status === "booked" ? (passato ? BG("fatta", g, "Lavoro fatto", "ok") : "") + BG("sposta", g, "Sposta") + BG("annulla", g, "Annulla", "no") : "";
  return `<article class="lav ${clima ? "cl" : g.kind === "delivery" ? "co" : "go"}"><div class="r1"><h3>${E(g.name)}</h3><span class="pr">${ore(g)}</span></div><div class="sub"><b>${E(cosa(g))}</b>${giorno ? "" : "<br>" + ggLungo(g.slots[0].d)}</div>${contatti(g)}${g.status === "pending" ? `<p class="stato">Da confermare${clima ? " su Frio Frio" : ""}</p>` : g.status === "done" ? `<p class="stato y">Fatto</p>` : ""}${b ? `<div class="btn" style="margin-top:10px">${b}</div>` : ""}</article>`;
};
const agendaHtml = () => {
  const A = S.A; if (!A) return `<p class="vuoto">Carico l'agenda…</p>`;
  if (A.errore) return `<p class="vuoto">${E(A.errore)}</p><button data-g="ricarica">Riprova</button>`;
  const T = A.golf.filter(g => aperta(g) || g.status === "done").concat(A.clima), t = oggiDR();
  if (!S.mese) { const pr = T.filter(g => g.status !== "done" && g.slots[0].d >= t).map(g => g.slots[0].d).sort()[0] || t; S.mese = [+pr.slice(0, 4), +pr.slice(5, 7) - 1]; }
  const [a, m] = S.mese, occ = {}; T.forEach(g => g.slots.forEach(v => { occ[v.d + "#" + v.i] = g; }));
  const ris = (d, i) => { const v = A.halves[d + "#" + (i < 2 ? 0 : 1)] || ""; return v.startsWith("b:") ? "bl" : v.startsWith("x:") ? "z3" : v === "g1" ? "z1" : v === "g2" ? "z2" : ""; };
  const cella = d => { if (!d) return "<span></span>"; const no = !O.feriale(d), bl = A.blocked.includes(d); return `<button data-gg="${d}" aria-label="${ggLungo(d)}" class="${d === t ? "td" : ""}${bl ? " bl" : ""}" aria-pressed="${d === S.giorno}" ${no ? "disabled" : ""}><b>${+d.slice(8)}</b>${no || bl ? "" : [0, 1, 2, 3].map(i => { const g = occ[d + "#" + i]; return `<i class="${g ? (g.kind === "delivery" ? "co" : g.kind ? "go" : "cl") + (g.status === "pending" ? " pe" : "") : ris(d, i)}"></i>`; }).join("")}</button>`; };
  const NZ = { z1: "Libero, riservato alla zona Bayahibe", z2: "Libero, riservato alla zona La Romana", z3: "Giornata riservata a un'altra zona", bl: "Bloccato su Frio Frio" };
  let G = "";
  if (S.giorno) {
    const d = S.giorno, visti = new Set();
    G = `<h2 class="gt">${ggLungo(d)}</h2>` + (A.blocked.includes(d) ? `<p class="vuoto">Giorno bloccato su Frio Frio.</p>` : [0, 1, 2, 3].map(i => { const g = occ[d + "#" + i]; if (g) { if (visti.has(g.id)) return ""; visti.add(g.id); return lavoro(g, true); } const z = ris(d, i), n = (A.halves[d + "#" + (i < 2 ? 0 : 1)] || "").slice(2); return `<p class="lib"><b>${O.T1[i]}-${O.T2[i]}</b> ${z ? NZ[z] + (z === "bl" && n ? ": " + E(n) : "") : "Libero"}</p>`; }).join(""));
  }
  const att = A.golf.filter(g => g.status === "pending" && g.slots[0].d >= t), vecchi = A.golf.filter(g => aperta(g) && g.slots[0].d < t), cp = A.clima.filter(g => g.status === "pending" && g.slots[0].d >= t).length;
  const futuri = A.golf.filter(g => g.status === "booked" && g.slots[0].d >= t);
  return gruppo("Da confermare", att, g => lavoro(g)) + (cp ? `<p class="sub">${cp === 1 ? "C'è 1 richiesta" : "Ci sono " + cp + " richieste"} di climatizzatori da confermare. <a href="https://www.friofriord.com/gestione" target="_blank" rel="noopener noreferrer">Apri Frio Frio</a></p>` : "") + gruppo("Da chiudere", vecchi, g => lavoro(g)) +
    `<div class="testa"><button data-mm="-1" aria-label="Mese precedente">‹</button><h2>${new Date(Date.UTC(a, m, 15)).toLocaleDateString("it-IT", { month: "long", year: "numeric", timeZone: "UTC" })}</h2><button data-mm="1" aria-label="Mese successivo">›</button></div>
    <div class="mese">${["L", "M", "M", "G", "V", "S", "D"].map(x => `<span class="wd">${x}</span>`).join("")}${O.mese(a, m).map(cella).join("")}</div>
    <div class="leg"><span><i class="go"></i>Golf cart</span><span><i class="co"></i>Consegna</span><span><i class="cl"></i>Climatizzatori</span><span><i class="z1"></i>Zona Bayahibe</span><span><i class="z2"></i>Zona La Romana</span><span><i class="z3"></i>Altra zona</span><span><i class="bl"></i>Bloccato</span></div>
    ${G || `<p class="sub">Tocca un giorno per vedere i lavori.</p>`}${gruppo("Prossimi golf cart e consegne", futuri, g => lavoro(g))}`;
};
/* ---------- finestra: fissa, sposta, avvisa ---------- */
const LM = ["en", "es", "it", "fr", "pl", "ru"], LOC = { en: "en-US", es: "es-DO", it: "it-IT", fr: "fr-FR", pl: "pl-PL", ru: "ru-RU" };
const MSG = {
  si: ["Hello {n}, this is TAAAC Solutions. Your appointment ({c}) is confirmed: {q}.", "Hola {n}, te escribe TAAAC Solutions. Tu cita ({c}) está confirmada: {q}.", "Ciao {n}, ti scrive TAAAC Solutions. Il tuo appuntamento ({c}) è confermato: {q}.", "Bonjour {n}, ici TAAAC Solutions. Votre rendez-vous ({c}) est confirmé : {q}.", "Cześć {n}, tu TAAAC Solutions. Twoja wizyta ({c}) jest potwierdzona: {q}.", "Здравствуйте, {n}! Это TAAAC Solutions. Ваша запись ({c}) подтверждена: {q}."],
  no: ["Hello {n}, this is TAAAC Solutions. We are not available on {q}. You can choose another time here: {l}", "Hola {n}, te escribe TAAAC Solutions. No estamos disponibles el {q}. Puedes elegir otro horario aquí: {l}", "Ciao {n}, ti scrive TAAAC Solutions. Non siamo disponibili {q}. Puoi scegliere un altro orario qui: {l}", "Bonjour {n}, ici TAAAC Solutions. Nous ne sommes pas disponibles le {q}. Vous pouvez choisir un autre horaire ici : {l}", "Cześć {n}, tu TAAAC Solutions. Nie jesteśmy dostępni: {q}. Inny termin możesz wybrać tutaj: {l}", "Здравствуйте, {n}! Это TAAAC Solutions. Мы не сможем приехать: {q}. Другое время можно выбрать здесь: {l}"],
  via: ["Hello {n}, this is TAAAC Solutions. The appointment ({c}) on {q} has been cancelled.", "Hola {n}, te escribe TAAAC Solutions. La cita ({c}) del {q} ha sido cancelada.", "Ciao {n}, ti scrive TAAAC Solutions. L'appuntamento ({c}) di {q} è stato annullato.", "Bonjour {n}, ici TAAAC Solutions. Le rendez-vous ({c}) du {q} a été annulé.", "Cześć {n}, tu TAAAC Solutions. Wizyta ({c}) została odwołana: {q}.", "Здравствуйте, {n}! Это TAAAC Solutions. Запись ({c}) отменена: {q}."],
  link: ["Hello {n}, this is TAAAC Solutions. Here you can choose the day and time of your golf cart maintenance: {l}", "Hola {n}, te escribe TAAAC Solutions. Aquí puedes elegir el día y la hora del mantenimiento de tu golf cart: {l}", "Ciao {n}, ti scrive TAAAC Solutions. Qui puoi scegliere giorno e orario della manutenzione del tuo golf cart: {l}", "Bonjour {n}, ici TAAAC Solutions. Vous pouvez choisir ici le jour et l'heure de l'entretien de votre golf cart : {l}", "Cześć {n}, tu TAAAC Solutions. Tutaj możesz wybrać dzień i godzinę serwisu golf carta: {l}", "Здравствуйте, {n}! Это TAAAC Solutions. Здесь можно выбрать день и время обслуживания гольф-кара: {l}"],
  maint: ["golf cart maintenance", "mantenimiento del golf cart", "manutenzione golf cart", "entretien du golf cart", "serwis golf carta", "обслуживание гольф-кара"],
  delivery: ["golf cart assembly and delivery", "montaje y entrega del golf cart", "montaggio e consegna golf cart", "montage et livraison du golf cart", "montaż i dostawa golf carta", "сборка и доставка гольф-кара"],
};
const lingua = (x, g) => [g?.lang, x?.configurazione?.lingua].find(l => LM.includes(l)) || "es";
const msgWa = (x, tipo, g) => {
  const l = lingua(x, g), i = LM.indexOf(l), v = { n: (x.nome || "").split(" ")[0], l: `${location.origin}/prenota?l=${l}#${x.accesso}`, c: g ? MSG[g.kind][i] : "", q: g ? new Date(g.slots[0].d + "T12:00:00Z").toLocaleDateString(LOC[l], { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }) + (g.kind === "delivery" ? "" : ", " + ore(g)) : "" };
  const tel = (x.tel || "").replace(/\D/g, ""); return tel.length > 6 ? `https://wa.me/${tel}?text=${encodeURIComponent(MSG[tipo][i].replace(/\{(\w)\}/g, (_, k) => v[k]))}` : "";
};
let W = null; // finestra aperta: { tipo: fissa | consegna | sposta | avvisa, ... }
const foglio = html => { const f = $("foglio"); f.innerHTML = html; if (!f.open) f.showModal(); };
const chiudiF = () => { W = null; $("foglio").close(); };
const avvisaWa = (x, tipo, g, titolo) => { W = null; const u = msgWa(x, tipo, g); foglio(`<h2>${E(titolo)}</h2>${u ? `<p class="sub">Vuoi avvisare ${E(x.nome)}?</p><div class="btn"><a class="ba" href="${E(u)}" target="_blank" rel="noopener noreferrer" data-f="chiudi">Apri WhatsApp</a><button data-f="chiudi">Chiudi</button></div>` : `<div class="btn"><button data-f="chiudi">Chiudi</button></div>`}`); };
const zonaF = () => (W.zona === "*" ? W.altra : W.zona).trim();
const libero = d => O.feriale(d) && d >= W.L.today && !W.L.blocked.includes(d) ? O.scelte(W.n, W.L.taken[d]) : [];
const finestra = () => {
  const x = W.x, PL = S.A.places.g1.concat(S.A.places.g2), cons = W.n === 4 && W.kind === "delivery";
  let cal = `<p class="sub">Scegli la zona per vedere i giorni liberi.</p>`;
  if (W.att) cal = `<p class="sub">Carico i giorni liberi…</p>`;
  else if (W.L) { const [a, m] = W.mese, sc = W.giorno ? libero(W.giorno) : [];
    cal = `<div class="testa"><button data-f="m-1" aria-label="Mese precedente">‹</button><b>${new Date(Date.UTC(a, m, 15)).toLocaleDateString("it-IT", { month: "long", year: "numeric", timeZone: "UTC" })}</b><button data-f="m1" aria-label="Mese successivo">›</button></div><div class="mese pic">${["L", "M", "M", "G", "V", "S", "D"].map(z => `<span class="wd">${z}</span>`).join("")}${O.mese(a, m).map(d => d ? `<button data-f="d${d}" aria-label="${ggLungo(d)}" aria-pressed="${d === W.giorno}" ${libero(d).length ? "" : "disabled"}>${+d.slice(8)}</button>` : "<span></span>").join("")}</div>${W.giorno ? `<p style="margin:0"><b>${ggLungo(W.giorno)}</b></p>` : ""}${sc.length && !cons ? `<div class="btn due">${sc.map((c, i) => `<button data-f="o${i}" aria-pressed="${String(c) === String(W.sc)}">${O.ora(c)}</button>`).join("")}</div>` : ""}`; }
  foglio(`<h2>${W.titolo}</h2><p class="sub">${E(x.nome)}${cons ? ", occupa tutta la giornata" : ""}</p>${W.id ? "" : `<div class="g2"><label>Zona<select id="w_zona"><option value="">Scegli</option>${PL.map(z => `<option ${z === W.zona ? "selected" : ""}>${E(z)}</option>`).join("")}<option value="*" ${W.zona === "*" ? "selected" : ""}>Un'altra zona</option></select></label>${W.zona === "*" ? `<label>Quale zona<input id="w_altra" maxlength="80" value="${E(W.altra)}"></label>` : ""}<label>Indirizzo<input id="w_ind" maxlength="160" value="${E(W.ind)}"></label></div>`}${cal}${S.A.posta && x.email ? `<label class="ck"><input type="checkbox" id="w_av" ${W.av ? "checked" : ""}> Manda l'email al cliente</label>` : ""}<p class="err" role="alert">${E(W.err || "")}</p><div class="btn"><button class="ok" data-f="ok" ${W.sc && !W.salva ? "" : "disabled"}>${W.salva ? "Salvo…" : W.id ? "Sposta e conferma" : "Metti in agenda"}</button><button data-f="chiudi">Annulla</button></div>`);
};
const orariF = async () => {
  const w = W, q = zonaF(); w.L = null; w.giorno = ""; w.sc = null; if (q.length < 2) return finestra();
  w.att = true; finestra();
  try { const L = await ag("orari", { luogo: q, tipo: w.kind }); if (W !== w || q !== zonaF()) return; w.L = L; w.err = ""; if (!w.mese) { const i = L.inicio > L.today ? L.inicio : L.today; w.mese = [+i.slice(0, 4), +i.slice(5, 7) - 1]; } } catch (e) { if (W !== w) return; w.err = e; }
  w.att = false; finestra();
};
const apriF = (x, o) => { const PL = S.A.places.g1.concat(S.A.places.g2), z = o.zona ?? x.zona ?? ""; W = { x, av: true, ind: x.indirizzo || "", giorno: "", sc: null, ...o, zona: !z || PL.includes(z) ? z : "*", altra: PL.includes(z) ? "" : z }; orariF(); };
const confermaF = async () => {
  const w = W; if (!w.id && zonaF().length < 2 || !w.id && w.ind.trim().length < 3) { w.err = "Scrivi zona e indirizzo."; return finestra(); }
  w.salva = true; w.err = ""; finestra();
  const slots = w.sc.map(i => ({ d: w.giorno, i })), avvisa = !!(w.av && S.A.posta && w.x.email);
  try {
    const r = await ag(w.id ? "sposta" : "fissa", w.id ? { id: w.id, slots, avvisa } : { cliente: w.x.id, tipo: w.kind, luogo: zonaF(), indirizzo: w.ind.trim(), slots, avvisa });
    S.giorno = w.giorno; S.mese = [+w.giorno.slice(0, 4), +w.giorno.slice(5, 7) - 1]; undo = null; await carica();
    avvisaWa(w.x, "si", r.appt, r.inviata ? "In agenda, email inviata" : "In agenda");
  } catch (e) { w.salva = false; if (W !== w) return; await orariF(); w.err = e; finestra(); }
};
const clienteDi = g => S.L.find(c => c.id === g.ref) || { nome: g.name, tel: g.phone, email: g.email };
const suAgenda = async (g, az, extra) => {
  if (S.occupato) return; S.occupato = true; document.body.classList.add("lavora"); const x = clienteDi(g);
  try {
    const r = await ag(az, { id: g.id, avvisa: true }); undo = null; await carica();
    if (extra) avvisaWa(x, extra, g, { conferma: "Confermato", rifiuta: "Rifiutato, l'orario è di nuovo libero", annulla: "Annullato, l'orario è di nuovo libero" }[az] + (r.inviata ? ". Email inviata" : "")); else { chiudiF(); avviso("Lavoro segnato come fatto"); }
  } catch (e) { if (e) { chiudiF(); avviso(e); caricaAgenda(); } } finally { S.occupato = false; document.body.classList.remove("lavora"); }
};
const SUG = {
  ricarica: () => { S.A = null; disegna(); caricaAgenda(); },
  conferma: g => suAgenda(g, "conferma", "si"), fatta: g => suAgenda(g, "fatta"),
  sposta: g => apriF(clienteDi(g), { id: g.id, kind: g.kind, n: g.kind === "delivery" ? 4 : g.units, titolo: "Sposta l'appuntamento", zona: g.place }),
  rifiuta: g => chiediF(g, "rifiuta", "no", "Rifiutare questa richiesta?", "Rifiuta"), annulla: g => chiediF(g, "annulla", "via", "Annullare questo appuntamento?", "Annulla l'appuntamento"),
};
const chiediF = (g, az, m, t, b) => { W = { chiede: () => suAgenda(g, az, m) }; foglio(`<h2>${t}</h2><p class="sub">${E(g.name)}, ${ggLungo(g.slots[0].d)}, ${ore(g)}</p><div class="btn"><button class="no" data-f="si">${b}</button><button data-f="chiudi">Indietro</button></div>`); };
const gruppo = (t, l, f) => l.length ? `<h2>${t} <span>${l.length}</span></h2>${l.map(f).join("")}` : "";
const costo = () => { const e = $("costo"); if (e) { const p = P[$("pl").value]; e.textContent = "Prezzo del sito: " + usd($("an").value === "3" ? p[2] : p[1]); } };
const disegna = () => {
  const q = S.q.toLowerCase(), T = k => S.L.filter(x => k === "cestino" ? x.eliminato_il : x.fase === k && !x.eliminato_il), ord = (a, b) => (a.ricontatta_il || "") < (b.ricontatta_il || "") ? -1 : 1;
  const V = T(S.tab).filter(x => [x.nome, x.tel, x.golf_cart, x.email, x.preventivo].join(" ").toLowerCase().includes(q)), og = x => !x.ricontatta_il || giorni(x.ricontatta_il) <= 0;
  $("nav").innerHTML = Object.entries(FASI).map(([k, l]) => { const L = T(k).filter(x => x.esito !== "stop" || k !== "ricontattare"), o = k === "ricontattare" ? L.filter(og).length : 0; return `<button role="tab" aria-selected="${S.tab === k}" data-t="${k}"><b>${L.length}</b>${l.replace(" ", "<br>")}${o ? `<i>${o} oggi</i>` : ""}</button>`; }).join("") + (() => { const n = GOLF().filter(g => aperta(g)).length, d = GOLF().filter(g => g.status === "pending").length; return `<button role="tab" aria-selected="${S.tab === "agenda"}" data-t="agenda"><b>${S.A ? n : "…"}</b>Agenda${d ? `<i>${d} ${d === 1 ? "nuova" : "nuove"}</i>` : ""}</button>`; })();
  document.querySelector(".bar").hidden = S.tab === "agenda";
  if (S.tab === "agenda") { $("form").innerHTML = ""; $("lista").innerHTML = agendaHtml(); return; }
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
const nuovoAb = () => { const anni = +$("an").value; return { piano: $("pl").value, anni, golf_carts: +$("gc").value, pagato_il: $("pag").value || G(0), attivo: true, appuntamenti: Array.from({ length: anni * 2 }, (_, i) => ({ numero: i + 1, data: "", ora: "", fatta: false })) }; };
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
  vai: (x, t) => { S.tab = "agenda"; S.giorno = t.dataset.d; S.mese = [+S.giorno.slice(0, 4), +S.giorno.slice(5, 7) - 1]; disegna(); document.querySelector(".gt")?.scrollIntoView({ block: "start" }); },
  fissa: x => apriF(x, { kind: "maint", n: attivo(x).golf_carts || 1, titolo: "Fissa la manutenzione" }),
  consegna: x => apriF(x, { kind: "delivery", n: 4, titolo: "Fissa montaggio e consegna" }),
  linkwa: x => { const u = msgWa(x, "link"); foglio(`<h2>Link per prenotare</h2><p class="sub">È personale: con questo link ${E(x.nome)} sceglie da solo giorno e orario.</p><div class="btn">${u ? `<a class="ba" href="${E(u)}" target="_blank" rel="noopener noreferrer" data-f="chiudi">Manda su WhatsApp</a>` : ""}<a class="ba bi" href="/prenota?l=${lingua(x)}#${x.accesso}" target="_blank" rel="noopener noreferrer" data-f="chiudi">Apri la pagina</a><button data-f="chiudi">Chiudi</button></div>`); },
  fatto: (x, t) => { const w = attivo(x).appuntamenti[t.dataset.i]; salva(x, w.fatta ? "Manutenzione riaperta" : "Manutenzione segnata come fatta", "Manutenzione " + w.numero + (w.fatta ? " riaperta" : " fatta"), y => { const z = attivo(y).appuntamenti[t.dataset.i]; z.fatta = !z.fatta; if (!z.fatta) { z.data = ""; z.ora = ""; } else if (!z.data) z.data = G(0); }); },
  modOk: x => { const d = leggi(); if (!d.nome) return $("f_nome").focus(); salva(x, "Dati salvati", "Dati modificati", y => Object.assign(y, d)); },
  nuovoOk: () => { const d = leggi(); if (!d.nome) return $("f_nome").focus(); S.tab = "nuovo"; salva({ abbonamenti: [], fase: "nuovo" }, "Cliente aggiunto", "Aggiunto a mano", y => Object.assign(y, d, { ricontatta_il: G(7) })); },
  canc: x => GOLF().some(g => g.ref === x.id && aperta(g)) ? avviso("Annulla prima i suoi appuntamenti in agenda.") : sposta(x, true), ripristina: x => sposta(x, false),
  sempreOk: async x => { const { error } = await db.rpc("elimina_cliente", { p_id: x.id }); if (error) return avviso("Non eliminato. Riprova."); S.open = null; undo = null; await carica(); avviso("Cliente eliminato per sempre"); },
};
document.addEventListener("click", e => {
  const t = e.target.closest("button,[data-f]"); if (!t || $("app").hidden) return;
  const f = t.dataset.f;
  if (f) {
    if (f === "chiudi") return setTimeout(chiudiF); if (!W) return; if (f === "si") return W.chiede(); if (f === "ok") return confermaF();
    if (f[0] === "m") { const d = new Date(Date.UTC(W.mese[0], W.mese[1] + +f.slice(1), 1)); W.mese = [d.getUTCFullYear(), d.getUTCMonth()]; }
    if (f[0] === "d") { W.giorno = f.slice(1); const c = libero(W.giorno); W.sc = c.length === 1 ? c[0] : null; }
    if (f[0] === "o") W.sc = libero(W.giorno)[+f.slice(1)];
    return finestra();
  }
  if (t.dataset.g) { const g = GOLF().find(z => z.id === t.dataset.id); return SUG[t.dataset.g](g); }
  if (t.dataset.gg) { S.giorno = t.dataset.gg; disegna(); return document.querySelector(".gt")?.scrollIntoView({ block: "nearest" }); }
  if (t.dataset.mm) { const d = new Date(Date.UTC(S.mese[0], S.mese[1] + +t.dataset.mm, 1)); S.mese = [d.getUTCFullYear(), d.getUTCMonth()]; S.giorno = ""; return disegna(); }
  if (t.dataset.t) { S.tab = t.dataset.t; S.open = null; S.nuovo = false; scrollTo(0, 0); return disegna(); }
  if (t.id === "nuovo") { S.nuovo = !S.nuovo; S.open = null; disegna(); return $("f_nome")?.focus(); }
  if (t.id === "annulla") return annulla();
  if (t.id === "esci") return db.auth.signOut({ scope: "local" }).then(() => { S.L = []; S.A = null; $("lista").innerHTML = ""; entra(); });
  const a = t.dataset.a; if (!a) return;
  if (a === "chiudi") { S.open = null; S.nuovo = false; return disegna(); }
  const x = S.L.find(c => c.id === t.dataset.id);
  if (MODULI[a] && x) { S.open = { id: x.id, f: a }; return disegna(); }
  if (AZIONI[a] && (x || a === "nuovoOk")) AZIONI[a](x, t);
});
$("cerca").addEventListener("input", e => { S.q = e.target.value; disegna(); });
document.addEventListener("change", e => { if (e.target.id === "pl" || e.target.id === "an") costo(); });
let tz;
$("foglio").addEventListener("input", e => {
  const v = e.target.value; if (!W) return;
  if (e.target.id === "w_zona") { W.zona = v; orariF(); if (v === "*") $("w_altra")?.focus(); }
  if (e.target.id === "w_altra") { W.altra = v; clearTimeout(tz); tz = setTimeout(async () => { await orariF(); const c = $("w_altra"); if (c) { c.focus(); c.setSelectionRange(99, 99); } }, 700); }
  if (e.target.id === "w_ind") W.ind = v; if (e.target.id === "w_av") W.av = e.target.checked;
});
$("foglio").addEventListener("close", () => { W = null; });
// Quando si torna sulla pagina, mostra anche ciò che ha fatto l'altra persona.
document.addEventListener("visibilitychange", () => { if (!document.hidden && !$("app").hidden && !S.open && !S.nuovo && !S.occupato && !W) carica(); });
avvia().catch(() => entra("login", "Connessione non riuscita. Riprova."));
})();
