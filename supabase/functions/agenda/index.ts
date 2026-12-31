// Agenda TAAAC: collega la gestione e la pagina del cliente all'agenda unica, che sta sul sito Frio Frio.
// Ogni richiesta verso Frio Frio è firmata con una chiave privata creata qui e mai esposta.
import { createClient } from "npm:@supabase/supabase-js@2.57.4";
import { giornoLungo, LINGUE, orario, ORE, testo } from "./testi.js";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
class Errore extends Error { constructor(public codice: string, public stato = 400) { super(codice); } }
const txt = (v: unknown, n: number) => String(v ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, " ").trim().slice(0, n);
const URL_DB = Deno.env.get("SUPABASE_URL")!, SERVIZIO = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL_DB, SERVIZIO, { auth: { persistSession: false, autoRefreshToken: false } });
const SITO = "https://www.taaac.solutions";
// deno-lint-ignore no-explicit-any
type R = Record<string, any>;

/* ---------- agenda unica ---------- */
const b64 = (b: ArrayBuffer) => btoa(String.fromCharCode(...new Uint8Array(b)));
let conf: { url: string; chiave: CryptoKey; pubblica: R } | null = null;
async function config() {
  if (conf) return conf;
  const leggi = async () => Object.fromEntries(((await db.from("impostazioni").select("*")).data || []).map((r: R) => [r.chiave, r.valore]));
  let v = await leggi();
  if (!v.chiave_agenda) {
    const k = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
    await db.from("impostazioni").insert({ chiave: "chiave_agenda", valore: await crypto.subtle.exportKey("jwk", k.privateKey) }); // se esiste già resta la prima
    v = await leggi();
  }
  const { d: _d, key_ops: _o, ext: _e, ...pubblica } = v.chiave_agenda;
  const chiave = await crypto.subtle.importKey("jwk", v.chiave_agenda, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return conf = { url: String(v.agenda_url || ""), chiave, pubblica };
}
async function agenda(action: string, dati: R = {}): Promise<R> {
  const { url, chiave } = await config();
  if (!url) throw new Errore("agenda", 503);
  const body = JSON.stringify({ ...dati, action, t: Date.now() });
  const firma = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, chiave, new TextEncoder().encode(body));
  let r: Response, j: R;
  try {
    r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", "x-firma": b64(firma) }, body, signal: AbortSignal.timeout(12000) });
    j = await r.json();
  } catch (e) { console.error("agenda", String(e)); throw new Errore("agenda", 503); }
  if (!j.ok) {
    if (r.status === 401 || r.status >= 500) { console.error("agenda", r.status, j.code); throw new Errore("agenda", 503); }
    throw new Errore(j.code, r.status);
  }
  return j;
}

/* ---------- clienti e visite ---------- */
const CAMPI = "id,nome,tel,email,zona,indirizzo,golf_cart,configurazione,accesso,fase,eliminato_il,abbonamenti(piano,anni,pagato_il,attivo,golf_carts,appuntamenti(numero,data,fatta))";
const attivo = (c: R) => (c.abbonamenti || []).find((a: R) => a.attivo);
const chiaveSub = (a: R) => `${a.pagato_il}|${a.piano}|${a.anni}`;
const scadenza = (a: R) => { const d = new Date(a.pagato_il + "T12:00:00Z"); d.setUTCFullYear(d.getUTCFullYear() + a.anni); return d.toISOString().slice(0, 10); };
const lingua = (c: R, l = "") => LINGUE.includes(l) ? l : LINGUE.includes(c.configurazione?.lingua) ? c.configurazione.lingua : "es";
const aperto = (a: R) => a.status === "pending" || a.status === "booked";
const oggi = () => new Date(Date.now() - 4 * 3600e3).toISOString().slice(0, 10);
/** Prima visita del piano non ancora fatta e senza un appuntamento aperto. */
const prossima = (c: R, golf: R[]) => {
  const a = attivo(c); if (!a) return null;
  const presi = golf.filter(g => g.kind === "maint" && aperto(g) && g.sub === chiaveSub(a)).map(g => g.visit);
  return [...a.appuntamenti].sort((m: R, n: R) => m.numero - n.numero).find((v: R) => !v.fatta && !presi.includes(v.numero))?.numero ?? null;
};
const storia = (id: string, autore: string, t: string) => db.from("storia").insert({ cliente_id: id, autore, testo: t.slice(0, 2500) });
const quando = (a: R) => giornoLungo(a.slots[0].d, "it") + ", " + orario(a, "it").toLowerCase();
const cosa = (a: R) => a.kind === "delivery" ? "Montaggio e consegna" : "Manutenzione " + a.visit;
async function cliente(id: string) {
  const { data } = await db.from("clienti").select(CAMPI).eq("id", id).is("eliminato_il", null).maybeSingle();
  if (!data) throw new Errore("cliente", 404);
  return data as R;
}
async function daLink(k: unknown) {
  if (!/^[0-9a-f]{64}$/.test(String(k))) throw new Errore("link", 404);
  const { data } = await db.from("clienti").select(CAMPI).eq("accesso", String(k)).is("eliminato_il", null).maybeSingle();
  if (!data) throw new Errore("link", 404);
  return data as R;
}
const pagina = (c: R, l: string) => `${SITO}/prenota?l=${l}#${c.accesso}`;

/* ---------- email (Resend) ---------- */
const H = (s: unknown) => String(s ?? "").replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";");
const postaAttiva = () => !!Deno.env.get("RESEND_API_KEY");
async function email(a: string, oggetto: string, righe: string[], link?: [string, string]) {
  const chiave = Deno.env.get("RESEND_API_KEY"); if (!chiave || !a) return false;
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1c1a16;max-width:560px;margin:auto">${righe.map(r => `<p>${H(r).replace(/\n/g, "<br>")}</p>`).join("")}${link ? `<p><a href="${H(link[0])}" style="background:#c9a84c;color:#000;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block">${H(link[1])}</a></p>` : ""}<p style="color:#6e685e">TAAAC Solutions</p></div>`;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + chiave, "Content-Type": "application/json" }, signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ from: Deno.env.get("MAIL_FROM") || "TAAAC Solutions <info@taaac.solutions>", to: [a], reply_to: "info@taaac.solutions", subject: oggetto, html, text: righe.join("\n\n") + (link ? "\n\n" + link[0] : "") }) });
    if (!r.ok) console.error("email", r.status, (await r.text()).slice(0, 300));
    return r.ok;
  } catch (e) { console.error("email", String(e)); return false; }
}
function alCliente(c: R, a: R, tipo: "Richiesta" | "Conferma" | "Rifiuto" | "Annullo" | "Promemoria") {
  const l = lingua(c, a.lang), x = testo(l);
  return email(c.email, "TAAAC Solutions: " + x("o" + tipo), [x("ciao").replace("{n}", c.nome.split(" ")[0]), x("t" + tipo),
    `${x(a.kind === "delivery" ? "cons" : "man")}\n${giornoLungo(a.slots[0].d, l)}, ${orario(a, l)}\n${a.address}, ${a.place}`],
    a.kind === "delivery" ? undefined : [pagina(c, l), x("bottone")]);
}
const aNoi = (oggetto: string, c: R, a: R) => email("info@taaac.solutions", oggetto + ": " + c.nome, [`${cosa(a)}\n${quando(a)}\n${a.address}, ${a.place}`, `${c.nome}\n${c.tel}\n${c.email}`, a.notes ? "Nota: " + a.notes : ""].filter(Boolean), [SITO + "/gestione", "Apri la gestione"]);

/* ---------- pagina del cliente ---------- */
const perCliente = (a: R) => ({ id: a.id, tipo: a.kind, stato: a.status, visita: a.visit, giorno: a.slots[0].d, slots: a.slots, luogo: a.place, indirizzo: a.address });
async function stato(c: R) {
  const a = attivo(c), m = await agenda("mine", { ref: c.id });
  const scade = a ? scadenza(a) : null, valido = !!a && scade! >= oggi();
  const aperti = m.golf.filter((g: R) => aperto(g) && g.slots[0].d >= oggi());
  return {
    ok: true, nome: c.nome, lingua: lingua(c), zona: c.zona, indirizzo: c.indirizzo, luoghi: [...m.places.g1, ...m.places.g2],
    piano: a ? { nome: a.piano, scade, valido, golfCart: a.golf_carts, visite: a.appuntamenti.length, fatte: a.appuntamenti.filter((v: R) => v.fatta).length } : null,
    appuntamenti: aperti.map(perCliente),
    // una manutenzione alla volta: la successiva si prenota dopo aver fatto quella aperta
    puoPrenotare: valido && !m.golf.some((g: R) => g.kind === "maint" && aperto(g)) && prossima(c, m.golf) !== null,
  };
}
async function prenota(c: R, b: R) {
  const s = await stato(c), a = attivo(c);
  if (!s.puoPrenotare) throw new Errore("non_disponibile");
  const slots = Array.isArray(b.slots) ? b.slots : [];
  if (!slots.length || String(slots[0]?.d) > s.piano!.scade!) throw new Errore("slot_out_of_range");
  const m = await agenda("mine", { ref: c.id });
  const l = lingua(c, txt(b.lingua, 5)), luogo = txt(b.luogo, 80), indirizzo = txt(b.indirizzo, 160);
  const { appt } = await agenda("book", { kind: "maint", by: "client", ref: c.id, sub: chiaveSub(a), visit: prossima(c, m.golf), units: a.golf_carts, place: luogo, address: indirizzo, slots, lang: l, name: c.nome, phone: c.tel, email: c.email, notes: txt(b.note, 1000) });
  await Promise.allSettled([db.from("clienti").update({ zona: luogo, indirizzo }).eq("id", c.id), storia(c.id, "Cliente", `Richiesta ${cosa(appt).toLowerCase()}: ${quando(appt)}`), alCliente(c, appt, "Richiesta"), aNoi("Nuova richiesta di manutenzione", c, appt)]);
  return { ok: true, appuntamento: perCliente(appt) };
}

/* ---------- gestione ---------- */
async function chi(req: Request) {
  const t = (req.headers.get("authorization") || "").replace(/^Bearer /, "");
  const u = createClient(URL_DB, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: "Bearer " + t } }, auth: { persistSession: false, autoRefreshToken: false } });
  const { data } = t ? await u.rpc("chi_sono") : { data: null };
  if (!data) throw new Errore("accesso", 401);
  return String(data);
}
async function gestione(req: Request, b: R) {
  const io = await chi(req);
  if (b.azione === "lista") return { ...(await agenda("all")), posta: postaAttiva() };
  if (b.azione === "orari") return await agenda("free", { place: txt(b.luogo, 80), kind: b.tipo });
  if (b.azione === "fissa") {
    const c = await cliente(String(b.cliente)), cons = b.tipo === "delivery", a = attivo(c);
    let visita = 0;
    if (!cons) { visita = prossima(c, (await agenda("mine", { ref: c.id })).golf) ?? 0; if (!a || !visita) throw new Errore("non_disponibile"); }
    const luogo = txt(b.luogo, 80), indirizzo = txt(b.indirizzo, 160);
    const { appt } = await agenda("book", { kind: cons ? "delivery" : "maint", by: "admin", ref: c.id, sub: cons ? "" : chiaveSub(a), visit: visita, units: cons ? 1 : a.golf_carts, place: luogo, address: indirizzo, slots: b.slots, lang: lingua(c), name: c.nome, phone: c.tel, email: c.email, notes: txt(b.note, 1000) });
    const [, , inviata] = await Promise.all([db.from("clienti").update({ zona: luogo, indirizzo }).eq("id", c.id), storia(c.id, io, `${cosa(appt)} in agenda: ${quando(appt)}`), b.avvisa ? alCliente(c, appt, "Conferma") : false]);
    return { ok: true, appt, inviata };
  }
  const AZ: Record<string, [string, string, "Conferma" | "Rifiuto" | "Annullo" | null]> = { conferma: ["confirm", "confermata", "Conferma"], rifiuta: ["reject", "rifiutata", "Rifiuto"], annulla: ["cancel", "annullata", "Annullo"], sposta: ["move", "spostata", "Conferma"], fatta: ["done", "fatta", null] };
  const az = AZ[b.azione]; if (!az) throw new Errore("azione");
  const { appt } = await agenda(az[0], { id: b.id, slots: b.slots });
  const { data: c } = await db.from("clienti").select(CAMPI).eq("id", appt.ref).maybeSingle();
  let inviata = false;
  if (c) {
    if (b.azione === "fatta" && appt.kind === "maint") await db.rpc("visita_fatta", { p_cliente: c.id, p_sub: appt.sub, p_numero: appt.visit, p_data: appt.slots[0].d, p_ora: ORE[appt.slots[0].i] });
    await storia(c.id, io, `${cosa(appt)} ${az[1]}: ${quando(appt)}`);
    if (b.avvisa && az[2]) inviata = await alCliente(c, appt, az[2]);
  }
  return { ok: true, appt, inviata };
}

/* ---------- ingresso ---------- */
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  if (req.method !== "POST") return out(405, { ok: false, codice: "metodo" });
  try {
    const raw = await req.text(); if (raw.length > 20000) throw new Errore("dati", 413);
    let b: R; try { b = JSON.parse(raw); } catch { throw new Errore("dati"); }
    switch (b.azione) {
      case "chiave": return out(200, { ok: true, pubblica: (await config()).pubblica });
      case "stato": return out(200, await stato(await daLink(b.k)));
      case "liberi": { await daLink(b.k); return out(200, await agenda("free", { place: txt(b.luogo, 80) })); }
      case "prenota": return out(200, await prenota(await daLink(b.k), b));
      case "disdici": {
        const c = await daLink(b.k), { appt } = await agenda("cancel", { id: b.id, ref: c.id });
        await Promise.allSettled([storia(c.id, "Cliente", `${cosa(appt)} annullata: ${quando(appt)}`), alCliente(c, appt, "Annullo"), aNoi("Manutenzione annullata dal cliente", c, appt)]);
        return out(200, { ok: true });
      }
      case "link": {
        if (!postaAttiva()) throw new Errore("posta", 503);
        const e = txt(b.email, 200).toLowerCase(), ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Errore("dati");
        for (const [k, n] of [["ip:" + ip, 6], ["em:" + e, 3]] as [string, number][]) {
          const h = b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(SERVIZIO + k)));
          if ((await db.rpc("frena", { p_chi: h, p_max: n })).data) throw new Errore("troppe", 429);
        }
        // Stessa risposta per tutti: la pagina non rivela chi è cliente.
        const { data } = await db.from("clienti").select(CAMPI).ilike("email", e.replace(/[\\%_]/g, "\\$&")).is("eliminato_il", null);
        const lavoro = Promise.allSettled((data || []).filter((c: R) => attivo(c)).slice(0, 5).map((c: R) => { const l = lingua(c, txt(b.lingua, 5)), x = testo(l); return email(c.email, "TAAAC Solutions: " + x("oLink"), [x("ciao").replace("{n}", c.nome.split(" ")[0]), x("tLink")], [pagina(c, l), x("bottone")]); }));
        // deno-lint-ignore no-explicit-any
        (globalThis as any).EdgeRuntime?.waitUntil?.(lavoro);
        return out(200, { ok: true });
      }
      case "promemoria": { // chiamata ogni giorno da Frio Frio; ogni promemoria parte una volta sola
        if (!postaAttiva()) return out(200, { ok: true, inviati: 0 });
        const { golf, today } = await agenda("golf"), d = new Date(today + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 1);
        const domani = d.toISOString().slice(0, 10); let inviati = 0;
        for (const a of golf.filter((g: R) => g.status === "booked" && g.slots[0].d === domani)) {
          const { data: c } = await db.from("clienti").select(CAMPI).eq("id", a.ref).maybeSingle();
          if (c?.email && (await agenda("remind", { id: a.id })).send && await alCliente(c, a, "Promemoria")) inviati++;
        }
        return out(200, { ok: true, inviati });
      }
      default: return out(200, await gestione(req, b));
    }
  } catch (e) {
    if (e instanceof Errore) return out(e.stato, { ok: false, codice: e.codice });
    console.error(String(e)); return out(500, { ok: false, codice: "server" });
  }
});
